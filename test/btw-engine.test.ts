import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { brandString } from '@deepseek-ai/dsh-brand'
import {
  createAssistantMessage,
  createSystemMessage,
  createToolResultMessage,
  createUserMessage,
  type GenerateOptions,
  type StreamChunk,
  type ToolCallId,
} from '@deepseek-ai/dsh-llm'
import { SessionStore, type SessionId } from '@deepseek-ai/dsh-session'
import type { ConnectionFetchRoute } from '@deepseek-ai/dsh-client-connection'
import type { CommandDefinition } from '@deepseek-ai/dsh-commands'
import {
  BTW_STREAM_PATH,
  apply,
  buildBtwPrompt,
  formatSessionTranscript,
  type BtwStreamEvent,
} from '../src/index.ts'
import { consumeSseChunk } from '../src/client/stream-client.ts'

describe('formatSessionTranscript & buildBtwPrompt', () => {
  it('flattens tool calls safely and preserves the tail within maxChars', () => {
    const callId = brandString('call-1') as ToolCallId
    const messages = [
      createSystemMessage('You are an agent.'),
      createUserMessage({
        content: [{ type: 'text', text: 'Older user question that may be trimmed' }],
        source: { kind: 'user' },
      }),
      createAssistantMessage({
        content: [
          { type: 'reasoning', text: 'secret internal reasoning' },
          { type: 'tool-call', id: callId, name: 'read_file', arguments: '{"path":"src/app.ts"}' },
        ],
        source: { provider: 'mock', model: 'mock-1' },
      }),
      createToolResultMessage({
        callId,
        content: [{ type: 'text', text: 'export const x = 42' }],
        isError: false,
      }),
      createAssistantMessage({
        content: [{ type: 'text', text: 'Final explanation mentioning WeakMap.' }],
        source: { provider: 'mock', model: 'mock-1' },
      }),
    ]

    const full = formatSessionTranscript(messages, 10_000)
    expect(full).not.toContain('You are an agent.')
    expect(full).not.toContain('secret internal reasoning')
    expect(full).toContain('[Tool call: read_file({"path":"src/app.ts"})]')
    expect(full).toContain('Final explanation mentioning WeakMap.')

    const compact = formatSessionTranscript(messages, 90)
    expect(compact).toContain('Final explanation mentioning WeakMap.')
    expect(compact).toContain('[Earlier conversation turns omitted')
  })

  it('builds numbered excerpts prompt for multiple stacked selections and follow-up quotes', () => {
    const firstTurnPrompt = buildBtwPrompt(
      {
        messages: [
          createUserMessage({
            content: [{ type: 'text', text: '重构一下缓存层' }],
            source: { kind: 'user' },
          }),
        ],
        cwd: '/repo/demo',
      },
      {
        sessionId: 's1',
        question: '对比 #1 和 #2',
        preset: 'compare',
        selections: [
          { text: 'new WeakMap()', context: '使用 new WeakMap() 缓存节点状态' },
          { text: 'new Map()', context: '使用 new Map() 索引活跃连接' },
        ],
      },
      { provider: 'mock', model: 'mock-1' },
      8_000,
    )

    expect(firstTurnPrompt.system).toContain('/repo/demo')
    expect(firstTurnPrompt.system).toContain('<highlighted_excerpt index="1">\nnew WeakMap()\n</highlighted_excerpt>')
    expect(firstTurnPrompt.system).toContain('<highlighted_excerpt index="2">\nnew Map()\n</highlighted_excerpt>')
    expect(firstTurnPrompt.system).toContain('Compare and contrast')
    expect(firstTurnPrompt.messages).toHaveLength(1)

    const followUpPrompt = buildBtwPrompt(
      { messages: [] },
      {
        sessionId: 's1',
        question: '那这里这个 FinalizationRegistry 呢？',
        preset: 'deep-dive',
        selections: [{ text: 'new FinalizationRegistry(cb)' }],
        history: [
          { role: 'user', text: '对比 #1 和 #2', quotes: ['new WeakMap()', 'new Map()'] },
          { role: 'assistant', text: 'WeakMap 弱引用，Map 强引用。' },
        ],
      },
      { provider: 'mock', model: 'mock-1' },
      8_000,
    )

    expect(followUpPrompt.messages).toHaveLength(3)
    expect(followUpPrompt.system).toContain('Provide a structured deep dive')
    expect(followUpPrompt.system).not.toContain('FinalizationRegistry')
    expect(followUpPrompt.system).not.toContain('Compare and contrast')
    const firstUserBlock = followUpPrompt.messages[0]?.content[0]
    const currentUserBlock = followUpPrompt.messages[2]?.content[0]
    expect(firstUserBlock?.type === 'text' && firstUserBlock.text).toContain('new WeakMap()')
    expect(firstUserBlock?.type === 'text' && firstUserBlock.text).toContain('new Map()')
    expect(currentUserBlock?.type === 'text' && currentUserBlock.text).toContain('FinalizationRegistry')
  })
})

describe('Host plugin integration (SSE + /btw command + zero session pollution)', () => {
  it('streams isolated BTW SSE frames without mutating the main session log', async () => {
    const ctx = new Context()
    const sessionFiber = ctx.plugin(SessionStore)
    await sessionFiber

    const capturedRequests: GenerateOptions[] = []
    const mockLlm = {
      listProviders: () => [{ id: 'mock-provider', name: 'Mock' }],
      listModels: async () => [{ provider: 'mock-provider', id: 'mock-fast', name: 'Mock Fast' }],
      stream: async function* (opts: GenerateOptions): AsyncGenerator<StreamChunk> {
        capturedRequests.push(opts)
        yield { type: 'reasoning-delta', index: 0, text: '思考一下…' }
        yield { type: 'text-delta', index: 1, text: '这是隔离旁路回答。' }
        yield { type: 'usage', usage: { inputTokens: 80, outputTokens: 15, totalTokens: 95 } }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }

    const registeredRoutes: ConnectionFetchRoute[] = []
    const mockConnection = {
      fetch: {
        register: (route: ConnectionFetchRoute) => {
          registeredRoutes.push(route)
          return () => {
            const idx = registeredRoutes.indexOf(route)
            if (idx >= 0) registeredRoutes.splice(idx, 1)
          }
        },
      },
    }

    const registeredCommands: CommandDefinition[] = []
    const mockCommands = {
      register: (def: CommandDefinition) => {
        registeredCommands.push(def)
        return () => {
          const idx = registeredCommands.indexOf(def)
          if (idx >= 0) registeredCommands.splice(idx, 1)
        }
      },
    }

    ctx.provide('llm', mockLlm as never)
    ctx.provide('connection', mockConnection as never)
    ctx.provide('commands', mockCommands as never)

    const sessionId = brandString('sess-live-1') as SessionId
    const session = ctx.sessions.create(sessionId)
    session.append(
      'user/message',
      createUserMessage({
        content: [{ type: 'text', text: '帮我写一个调度器' }],
        source: { kind: 'user' },
      }),
      { surfaceOp: 'append' },
    )
    const seqBefore = session.seq

    const pluginFiber = ctx.plugin(
      { name: 'dsh-aside', inject: ['llm', 'sessions'], apply },
      {
        maxContextChars: 16_000,
        maxOutputTokens: 1_024,
      },
    )

    await pluginFiber
    await new Promise((r) => setTimeout(r, 0))

    const route = registeredRoutes.find((r) => r.path === BTW_STREAM_PATH)
    expect(route).toBeDefined()

    const req = new Request(`http://127.0.0.1:3080${BTW_STREAM_PATH}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        sessionId: 'sess-live-1',
        question: '这个调度器支持取消吗？',
        selection: { text: 'AbortController', preset: 'explain' },
      }),
    })

    const res = await route!.fetch(req)
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/event-stream')

    const bodyText = await res.text()
    const { events } = consumeSseChunk('', bodyText)
    expect(events.map((e: BtwStreamEvent) => e.type)).toEqual([
      'meta',
      'reasoning-delta',
      'text-delta',
      'usage',
      'done',
    ])

    // Main session must remain completely untouched (zero pollution!).
    expect(session.seq).toBe(seqBefore)
    // Tool list must remain absent (strictly read-only).
    expect(capturedRequests[0]?.tools).toBeUndefined()
    expect(capturedRequests[0]?.system).toContain('帮我写一个调度器')
    expect(capturedRequests[0]?.system).toContain('AbortController')

    // Host `/btw` command should also work end-to-end.
    const btwCmd = registeredCommands.find((c) => c.name === 'btw')
    expect(btwCmd).toBeDefined()
    const cmdOutcome = await btwCmd!.handler({
      commandId: brandString('cmd-1') as never,
      agent: { session } as never,
      rawInput: ' 快速问一个问题',
      attachments: [],
      signal: new AbortController().signal,
    })
    expect(cmdOutcome).toEqual({ kind: 'success', text: '这是隔离旁路回答。' })
    expect(session.seq).toBe(seqBefore)

    await pluginFiber.dispose()
    expect(registeredRoutes).toHaveLength(0)
    expect(registeredCommands).toHaveLength(0)
  })
})
