/**
 * dsh-aside, Host (Node) half.
 *
 * Mounts:
 * 1. Carrier-neutral authenticated SSE endpoint `POST /api/dsh-aside/stream`
 *    on `ctx.connection.fetch` (works in both `dsh web` and Electron Desktop).
 * 2. A registered /btw command and an explicit one-shot headless overlay.
 *
 * @module dsh-aside
 */

import { randomUUID } from 'node:crypto'
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type {} from '@deepseek-ai/dsh-commands'
import type { HostConnectionHandle } from '@deepseek-ai/dsh-client-connection'
import {
  BTW_STREAM_PATH,
  PLUGIN_NAME,
  encodeSseEvent,
  parseBtwStreamRequest,
} from './protocol.ts'
import { runBtwOnce, streamBtw, type BtwEngineConfig } from './btw-engine.ts'

export {
  BTW_SIDEBAR_TAB_ID,
  BTW_SIDEBAR_TAB_KIND,
  BTW_STREAM_PATH,
  MAX_SELECTIONS,
  PLUGIN_NAME,
  encodeSseEvent,
  parseBtwStreamRequest,
  resolveRequestSelections,
  type BtwHistoryTurn,
  type BtwPresetId,
  type BtwScope,
  type BtwSelectionPayload,
  type BtwStreamEvent,
  type BtwStreamRequest,
  type BtwUsage,
} from './protocol.ts'
export {
  buildBtwPrompt,
  formatSessionTranscript,
  loadSessionSnapshot,
  resolveBtwRoute,
  runBtwOnce,
  streamBtw,
  type BtwEngineConfig,
  type BtwOnceResult,
  type SessionSnapshot,
} from './btw-engine.ts'

export const name = PLUGIN_NAME

export const inject = ['llm', 'sessions']

export interface Config {
  /** Only set by the optional overlay that replaces the stock one-shot runner. */
  asideOnly?: boolean
  /** Optional provider override for BTW calls (falls back to current session model). */
  provider?: string
  /** Optional model override for BTW calls (must be set together with `provider`). */
  model?: string
  /** Character ceiling for the flattened main-session transcript context. */
  maxContextChars: number
  /** Maximum output tokens for each BTW answer. */
  maxOutputTokens: number
}

export const Config: z<Config> = z.object({
  asideOnly: z.boolean().default(false),
  provider: z.string().description('Optional LLM provider override for /btw requests'),
  model: z.string().description('Optional LLM model override for /btw requests'),
  maxContextChars: z.natural().default(32_000).description('Max characters of main-chat transcript included in BTW context'),
  maxOutputTokens: z.natural().default(2_048).description('Max output tokens for each BTW answer'),
})

function connectionOf(ctx: Context): HostConnectionHandle | undefined {
  return Reflect.get(ctx, 'connection') as HostConnectionHandle | undefined
}

function createSseStreamResponse(
  ctx: Context,
  request: Request,
  engineConfig: BtwEngineConfig,
  lifetime: AbortSignal,
): Promise<Response> {
  return (async () => {
    let rawBody: unknown
    try {
      rawBody = await request.json()
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
        status: 400,
        headers: { 'content-type': 'application/json; charset=utf-8' },
      })
    }

    const parsed = parseBtwStreamRequest(rawBody)
    if (!parsed.ok) {
      return new Response(JSON.stringify({ error: parsed.message }), {
        status: 400,
        headers: { 'content-type': 'application/json; charset=utf-8' },
      })
    }

    const btwRequest = parsed.value
    const encoder = new TextEncoder()
    const abortController = new AbortController()
    const combinedSignal = AbortSignal.any([request.signal, abortController.signal, lifetime])

    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const event of streamBtw(ctx, btwRequest, engineConfig, combinedSignal)) {
            if (combinedSignal.aborted) break
            controller.enqueue(encoder.encode(encodeSseEvent(event)))
          }
        } catch (error) {
          if (!combinedSignal.aborted) {
            const message = error instanceof Error ? error.message : String(error)
            controller.enqueue(
              encoder.encode(
                encodeSseEvent({
                  type: 'error',
                  code: 'BTW_INTERNAL',
                  message,
                }),
              ),
            )
          }
        } finally {
          try {
            controller.close()
          } catch {
            // Stream already closed or cancelled by consumer.
          }
        }
      },
      cancel() {
        abortController.abort(new Error('BTW SSE stream cancelled by client'))
      },
    })

    return new Response(body, {
      status: 200,
      headers: {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache, no-transform',
        'x-accel-buffering': 'no',
      },
    })
  })()
}

interface HeadlessServices {
  appExit: (status: number) => void
  headlessStartup: { task?: string; sessionId?: string }
  loader?: { await(): Promise<unknown> }
}

function startAsideOnly(ctx: Context, config: BtwEngineConfig): void {
  const services = ctx as unknown as { get<K extends keyof HeadlessServices>(name: K): HeadlessServices[K] }
  const exit = services.get('appExit')
  if (!exit) throw new Error('The headless launcher is required.')
  const controller = new AbortController()
  ctx.effect(() => () => controller.abort(), 'dsh-aside: headless cancellation')
  const run = async () => {
    await services.get('loader')?.await()
    const startup = services.get('headlessStartup')
    const question = /^\/btw\s+([\s\S]+)$/.exec(startup?.task?.trim() ?? '')?.[1]
    if (!question) throw new Error('Usage: /btw <question>')
    const parsed = parseBtwStreamRequest({ sessionId: startup.sessionId ?? randomUUID(), question })
    if (!parsed.ok) throw new Error(parsed.message)
    const result = await runBtwOnce(ctx, parsed.value, config, controller.signal)
    process.stdout.write(result.text + '\n')
    exit(0)
  }
  void run().catch((error: unknown) => {
    if (controller.signal.aborted) return
    process.stderr.write((error instanceof Error ? error.message : String(error)) + '\n')
    exit(1)
  })
}

export function apply(ctx: Context, config: Config): void {
  const engineConfig: BtwEngineConfig = {
    ...(config.provider ? { provider: config.provider } : {}),
    ...(config.model ? { model: config.model } : {}),
    maxContextChars: config.maxContextChars ?? 32_000,
    maxOutputTokens: config.maxOutputTokens ?? 2_048,
  }

  if (config.asideOnly) return startAsideOnly(ctx, engineConfig)

  const lifetime = new AbortController()
  ctx.effect(() => () => lifetime.abort(), 'dsh-aside: cancel active requests')

  // Register the authenticated SSE endpoint whenever a client connection carrier is mounted.
  ctx.inject(['connection'], (connCtx) => {
    const conn = connectionOf(connCtx)
    if (!conn) return
    connCtx.effect(
      () =>
        conn.fetch.register({
          path: BTW_STREAM_PATH,
          methods: ['POST'],
          requestBody: 'buffered',
          fetch: (request) => createSseStreamResponse(ctx, request, engineConfig, lifetime.signal),
        }),
      'dsh-aside: stream route',
    )
  })

  // Register the `/btw` human slash command for Web, TUI, and headless surfaces.
  ctx.inject(['commands'], (cmdCtx) => {
    cmdCtx.effect(
      () =>
        cmdCtx.commands.register({
          name: 'btw',
          recordInput: false,
          description: 'Ask a quick side question without polluting the main conversation',
          input: { hint: '<question>' },
          handler: async (invocation) => {
            const question = invocation.rawInput.trim()
            if (question.length === 0) {
              return {
                kind: 'error',
                text: 'Usage: /btw <question> (or highlight text in chat to ask inline).',
              }
            }
            const parsed = parseBtwStreamRequest({sessionId: String(invocation.agent.session.id), question})
            if (!parsed.ok) return { kind: 'error', text: parsed.message }
            try {
              const result = await runBtwOnce(
                ctx,
                parsed.value,
                engineConfig,
                invocation.signal ? AbortSignal.any([invocation.signal, lifetime.signal]) : lifetime.signal,
              )
              return {
                kind: 'success',
                text: result.text || '(Empty response)',
              }
            } catch (error) {
              return {
                kind: 'error',
                text: error instanceof Error ? error.message : String(error),
              }
            }
          },
        }),
      'dsh-aside: /btw command',
    )
  })
}
