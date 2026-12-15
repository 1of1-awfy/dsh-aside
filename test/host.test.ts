import { expect, it, vi } from 'vitest'
import { Session } from '@deepseek-ai/dsh-session'
import { SessionPersistenceNotFoundError } from '@deepseek-ai/dsh-session-persistence'
import {
  apply,
  buildBtwPrompt,
  formatSessionTranscript,
  loadSessionSnapshot,
  parseBtwStreamRequest,
  resolveBtwRoute,
  runBtwOnce,
} from '../src/index.ts'

const base = { sessionId: 'A', question: 'why' }
const config = { maxContextChars: 1000, maxOutputTokens: 200 }
const route = { provider: 'p', model: 'm' }
const delta = { type: 'text-delta', text: '答' }
const finish = { type: 'finish', reason: { kind: 'stop' } }
const msg = (text: string) => ({ role: 'user', content: [{ type: 'text', text }] })

function host(chunks: unknown[] = [delta, finish]) {
  const log = [msg('CHAT_A')]
  const live = {
    header: { cwd: 'CWD_A' },
    requestContext: () => route,
    requestHeader: () => undefined,
    deriveMessages: () => log,
  }
  const requests: any[] = []
  const routes = new Set<any>(),
    commands = new Set<any>(),
    cleanup: Function[] = []
  const register = (set: Set<any>) => (item: any) => {
    set.add(item)
    return () => set.delete(item)
  }
  const ctx: any = {
    sessions: { get: vi.fn(() => live) },
    get: () => undefined,
    connection: { fetch: { register: register(routes) } },
    commands: { register: register(commands) },
    effect: (run: Function) => cleanup.push(run()),
    inject: (_: any, run: Function) => run(ctx),
    llm: {
      listProviders: () => [{ id: 'p' }],
      listModels: async () => [{ provider: 'p', id: 'm' }],
      stream: async function* (opts: any) {
        requests.push(opts)
        yield* chunks
      },
    },
  }
  const install = () => apply(ctx, config)
  const uninstall = () => cleanup.splice(0).forEach((f) => f())
  const post = (body: any) =>
    [...routes][0].fetch(
      new Request('http://localhost/', {
        method: 'POST',
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
    )
  const command = (rawInput: string) =>
    [...commands][0].handler({ agent: { session: { id: 'A' } }, rawInput })
  return { ctx, log, requests, post, command, install, uninstall, routes, commands }
}

it('A02 A03 A05 F01 V03 tool-free command and web, lifecycle', async () => {
  const h = host()
  for (let i = 0; i < 3; i++) {
    h.install()
    expect([h.routes.size, h.commands.size]).toEqual([1, 1])
    expect((await h.command(' ')).text).toContain('Usage')
    expect(h.requests).toHaveLength(2 * i)
    expect((await h.command('why')).text).toBe('答')
    expect(await (await h.post(base)).text()).toContain('"done"')
    const { signal, ...web } = h.requests.at(-1)
    const payload = ({ messages, signal, ...rest }: any) => ({
      ...rest,
      messages: messages.map(({ role, content }: any) => ({ role, content })),
    })
    expect(payload(web)).toEqual(payload(h.requests.at(-2)))
    expect(web.tools).toBeUndefined()
    expect(h.log).toEqual([msg('CHAT_A')])
    expect(h.requests.at(-1).signal.aborted).toBe(false)
    h.uninstall()
    expect(h.requests.at(-1).signal.aborted).toBe(true)
    expect([h.routes.size, h.commands.size]).toEqual([0, 0])
  }
})

it('F01 one-shot overlay only handles /btw, without agent dispatch', async () => {
  const h = host()
  const startup = { task: '/btw first' }
  const stdout = vi.spyOn(process.stdout, 'write').mockReturnValue(true)
  const stderr = vi.spyOn(process.stderr, 'write').mockReturnValue(true)
  const launch = () =>
    new Promise((resolve) => {
      const services: Record<string, unknown> = { headlessStartup: startup, appExit: resolve }
      h.ctx.get = (key: string) => services[key]
      apply(h.ctx, { ...config, asideOnly: true })
    })
  try {
    expect(await launch()).toBe(0)
    expect(stdout).toHaveBeenCalledWith('答\n')
    for (const task of ['/btw', 'unrelated', '/btw ' + 'q'.repeat(12001)]) {
      startup.task = task
      expect(await launch()).toBe(1)
    }
    expect(stderr).toHaveBeenCalledWith('Usage: /btw <question>\n')
    expect(h.requests).toHaveLength(1)
    expect(h.requests[0].tools).toBeUndefined()
    expect(h.commands.size).toBe(0)
    h.uninstall()
  } finally {
    stdout.mockRestore()
    stderr.mockRestore()
  }
})

it('E05 HTTP 400 rejects invalid payloads before model dispatch, limits input', async () => {
  const h = host()
  h.install()
  for (const body of [
    '{',
    'null',
    {},
    { question: 'x' },
    { ...base, question: ' ' },
    { ...base, question: 'a'.repeat(12001) },
    ...[
      { scope: 'bad' },
      { scope: 'selection' },
      { selection: 1 },
      { selection: { text: ' ' } },
      { selections: 1 },
      { selections: [null] },
      { history: 1 },
      { history: [1] },
      { history: [{ role: 'tool' }] },
    ].map((fields) => ({ ...base, ...fields })),
  ]) {
    expect((await h.post(body)).status).toBe(400)
  }
  expect(h.requests).toHaveLength(0)
  for (const n of [0, 1]) {
    const res = await h.post({
      ...base,
      question: 'x'.repeat(12000),
      selections: [{ text: 'y'.repeat(8000 + n) }],
      history: Array.from({ length: 40 + n }, (_, i) => ({ role: 'user', text: String(i) })),
    })
    expect(res.status).toBe(200)
    await res.text()
    const { messages } = h.requests[n]
    expect(messages).toHaveLength(41)
    expect(messages[0].content[0].text).toBe(String(n))
    expect(messages.at(-1).content[0].text.match(/y+/)[0]).toHaveLength(8000)
  }
  expect(parseBtwStreamRequest({ ...base, history: [{ role: 'user', text: ' ' }] })).toEqual({
    ok: true,
    value: base,
  })
})

it('F05 limited scope excludes transcript, working directory, neighboring text and tools', async () => {
  const h = host()
  h.install()
  const sel = { text: 'SELECTED', context: 'SIDE_A' }
  for (const scope of ['conversation', 'selection']) {
    await (await h.post({ ...base, scope, selection: sel })).text()
  }
  expect(h.ctx.sessions.get).toHaveBeenCalledTimes(1)
  expect(h.requests[0].system).toContain('CHAT_A')
  expect(h.requests[0].system).toContain('CWD_A')
  expect(h.requests[0].system).toContain('SIDE_A')
  expect(h.requests[1].system).toContain('SELECTED')
  expect(JSON.stringify(h.requests[1])).not.toMatch(/CHAT_A|SIDE_A|CWD_A/)
  expect(h.requests[1].tools).toBeUndefined()
  const guarded = buildBtwPrompt(
    { cwd: 'CWD_A', messages: [msg('TOOL_A')] as any },
    { ...base, scope: 'selection', selection: sel },
    route,
    1000,
  )
  expect(JSON.stringify(guarded)).not.toMatch(/TOOL_A|SIDE_A|CWD_A/)
})

it('E01 E04 rejects missing finish, empty body, max tokens, cancellation and provider errors', async () => {
  for (const chunks of [
    [delta],
    [finish],
    [],
    [delta, { type: 'finish', reason: { kind: 'max-tokens' } }],
    [{ type: 'finish', reason: { kind: 'aborted', failure: {} } }],
    [{ type: 'finish', reason: { kind: 'error', failure: { message: 'bad', code: 'BAD' } } }],
  ]) {
    const h = host(chunks)
    await expect(runBtwOnce(h.ctx, base, config)).rejects.toThrow()
  }
  const h = host()
  h.install()
  h.ctx.llm.listProviders = () => []
  expect((await h.command('why')).kind).toBe('error')
  expect(await (await h.post(base)).text()).toContain('BTW_INTERNAL')
  h.ctx.llm.listProviders = () => [{ id: 'p' }]
  expect((await h.command('why')).kind).toBe('success')
})

it('A03 cold snapshot closes even on read failure, absent session and cancellation', async () => {
  const h = host()
  h.ctx.sessions.get = () => undefined
  expect(await loadSessionSnapshot(h.ctx, 'cold')).toEqual({ messages: [] })
  const close = vi.fn()
  const read = vi.fn().mockResolvedValueOnce({ events: [] }).mockRejectedValueOnce(Error('read failed'))
  const open = vi.fn().mockResolvedValue({ close, read, header: {} })
  h.ctx.get = () => ({ open })
  const spy = vi.spyOn(Session, 'create').mockReturnValue({
    requestContext: () => undefined,
    requestHeader: () => ({ config: route }),
    deriveMessages: () => [],
    header: {},
  } as any)
  try {
    const signal = new AbortController().signal
    expect(await loadSessionSnapshot(h.ctx, 'cold', signal)).toEqual({ route, messages: [] })
    expect(open).toHaveBeenCalledWith('cold', 'read', { signal })
    await expect(loadSessionSnapshot(h.ctx, 'cold')).rejects.toThrow('read failed')
    expect(close).toHaveBeenCalledTimes(2)
    open.mockRejectedValueOnce(new SessionPersistenceNotFoundError('cold' as never))
    expect(await loadSessionSnapshot(h.ctx, 'cold')).toEqual({ messages: [] })
    open.mockRejectedValueOnce(Error('storage'))
    await expect(loadSessionSnapshot(h.ctx, 'cold')).rejects.toThrow('storage')
    await expect(loadSessionSnapshot(h.ctx, 'cold', AbortSignal.abort())).rejects.toThrow()
  } finally {
    spy.mockRestore()
  }
})

it('model priority, fallback and optional reasoning/usage metadata', async () => {
  const { ctx } = host([
    { type: 'reasoning-delta', text: 'r' },
    {
      type: 'usage',
      usage: { inputTokens: 1, outputTokens: 2, cacheReadTokens: 1, reasoningTokens: 1 },
    },
    delta,
    finish,
  ])
  expect(
    await resolveBtwRoute(ctx, { messages: [], route }, { ...config, ...route, model: 'override' }),
  ).toMatchObject({ model: 'override' })
  ctx.get = () => ({ currentSelection: () => route })
  expect(await resolveBtwRoute(ctx, { messages: [] }, config)).toEqual(route)
  ctx.get = () => undefined
  ctx.llm.listProviders = () => [{ id: 'x' }, { id: 'y' }, { id: 'p' }]
  ctx.llm.listModels = vi
    .fn()
    .mockRejectedValueOnce(Error())
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ provider: 'p', id: 'm' }])
  expect(await resolveBtwRoute(ctx, { messages: [] }, config)).toEqual(route)
  expect(await runBtwOnce(ctx, base, config)).toMatchObject({
    reasoning: 'r',
    usage: { reasoningTokens: 1 },
  })
})

it('transcript omits internal roles, formats multimodal and tool context within bounds', () => {
  const history: any = [
    { role: 'system' },
    { role: 'developer' },
    {
      role: 'assistant',
      content: [
        { type: 'image' },
        { type: 'file', attachment: { name: 'demo' } },
        { type: 'tool-addition' },
        { type: 'other' },
        { type: 'text', text: ' ' },
      ],
    },
    { role: 'tool', isError: true, content: [{ type: 'text', text: 'oops' }] },
    msg(''),
  ]
  const formatted = formatSessionTranscript(history, 2000)
  expect(formatted).toContain('Tool error')
  expect(formatted).toContain('demo')
  expect(formatSessionTranscript([msg('a'.repeat(999))] as any, 10)).toMatch(/a{10}$/)
  for (const preset of ['deep-dive', 'example', 'connect', 'compare', 'explain'] as const) {
    expect(
      buildBtwPrompt(
        { messages: [] },
        { ...base, selection: { text: 'q', context: 'c' }, preset },
        route,
        100,
      ).system,
    ).toContain('Task focus')
  }
})
