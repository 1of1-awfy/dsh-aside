import { afterEach, expect, it, vi } from 'vitest'
import { setImmediate as tick } from 'node:timers/promises'
import { BtwSessionStore } from '../src/client/store.ts'
import { encodeSseEvent as frame } from '../src/protocol.ts'

const text = (text: string) => frame({ type: 'text-delta', text })
const done = frame({ type: 'done', finishKind: 'stop' })
const answer = () => new Response(text('完整') + done)
const stores: BtwSessionStore[] = []
function setup(id = 'A') {
  const store = new BtwSessionStore({ sessionId: id })
  stores.push(store)
  return store
}
function pending() {
  let writer!: ReadableStreamDefaultController<Uint8Array>
  const response = new Response(
    new ReadableStream({
      start(c) {
        writer = c
      },
    }),
  )
  return {
    response,
    send: (data: string) => writer.enqueue(new TextEncoder().encode(data)),
    end: () => writer.close(),
  }
}
afterEach(() => {
  stores.splice(0).forEach((store) => store.dispose())
  vi.restoreAllMocks()
})

it('E01 normal stream and three turns preserve exact history', async () => {
  const mock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => answer())
  const s = setup()
  for (const q of ['one', 'two', 'three']) {
    s.submitQuestion(q)
    await tick()
    expect(s.getSnapshot().turns.at(-1)).toMatchObject({ answer: '完整', status: 'done' })
  }
  expect(
    JSON.parse(String(mock.mock.calls[2][1]?.body)).history.map((x: { text: string }) => x.text),
  ).toEqual(['one', '完整', 'two', '完整'])
})

it.each([text('半截'), done, 'data: {broken}\n\n', ''])(
  'E01 incomplete SSE %j is excluded from history',
  async (data) => {
    const mock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(data))
      .mockResolvedValueOnce(answer())
    const s = setup()
    s.submitQuestion('broken')
    await tick()
    expect(s.getSnapshot().turns[0]).toMatchObject({
      status: 'error',
      answer: data.startsWith(text('半截')) ? '半截' : '',
    })
    s.submitQuestion('new')
    await tick()
    expect(JSON.parse(String(mock.mock.calls[1][1]?.body)).history).toBeUndefined()
  },
)

it('E02 ignores late abort, old answer and done after retry, 20 cycles', async () => {
  const mock = vi.spyOn(globalThis, 'fetch')
  for (let i = 0; i < 20; i++) {
    const s = setup()
    const old = pending(),
      fresh = pending()
    let reject!: (reason: Error) => void
    mock
      .mockReturnValueOnce(
        new Promise<Response>((_, r) => {
          reject = r
        }),
      )
      .mockResolvedValueOnce(old.response)
      .mockResolvedValueOnce(fresh.response)
    s.submitQuestion('q')
    const id = s.getSnapshot().turns[0].id
    s.stop()
    s.retryTurn(id)
    await tick()
    s.stop()
    s.retryTurn(id)
    fresh.send(text('新'))
    await tick()
    reject(new DOMException('cancelled', 'AbortError'))
    old.send(text('旧') + done)
    old.end()
    await tick()
    expect(s.getSnapshot().turns[0]).toMatchObject({ answer: '新', status: 'streaming' })
    fresh.send(done)
    fresh.end()
    await tick()
    expect(s.getSnapshot().turns[0]).toMatchObject({ answer: '新', status: 'done' })
  }
})

it.each(['stop', 'resetConversation', 'dispose'] as const)(
  'E03 %s aborts before or after first byte',
  async (action) => {
    const mock = vi.spyOn(globalThis, 'fetch')
    for (const initial of ['', text('先')]) {
      const s = setup(),
        flow = pending()
      mock.mockResolvedValueOnce(flow.response)
      s.submitQuestion('question')
      if (initial) flow.send(initial)
      await tick()
      const signal = mock.mock.calls.at(-1)?.[1]?.signal
      const observer = vi.fn()
      s.subscribe(observer)
      s[action]()
      observer.mockClear()
      expect(signal?.aborted).toBe(true)
      flow.send(text('迟到') + done)
      flow.end()
      await tick()
      expect(observer).not.toHaveBeenCalled()
      if (action === 'resetConversation') expect(s.getSnapshot().turns).toHaveLength(0)
      if (action === 'dispose') continue
      mock.mockResolvedValueOnce(answer())
      s.submitQuestion('next')
      await tick()
      expect(s.getSnapshot().turns.at(-1)?.status).toBe('done')
      expect(JSON.parse(String(mock.mock.calls.at(-1)?.[1]?.body)).history).toBeUndefined()
    }
  },
)

it('quick actions keep the active stream intact and retry the exact original intent', async () => {
  const flow = pending()
  const mock = vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(flow.response)
    .mockResolvedValueOnce(answer())
    .mockResolvedValueOnce(answer())
  const s = setup()
  s.addQuoteToBtw({ text: 'first' })
  s.submitQuestion('Explain this', 'explain')
  s.addQuoteToBtw({ text: 'next' })
  s.submitQuestion('Do not interrupt', 'example')
  expect(mock).toHaveBeenCalledTimes(1)
  expect(mock.mock.calls[0][1]?.signal?.aborted).toBe(false)
  s.stop()
  flow.end()
  s.retryTurn(s.getSnapshot().turns[0].id)
  await tick()
  expect(JSON.parse(String(mock.mock.calls[1][1]?.body)).preset).toBe('explain')
  expect(mock.mock.calls[1][1]?.body).toBe(mock.mock.calls[0][1]?.body)
  expect(s.getSnapshot().pendingQuotes.map(q => q.text)).toEqual(['next'])
  s.submitQuestion('Manual follow-up')
  await tick()
  const followUp = JSON.parse(String(mock.mock.calls[2][1]?.body))
  expect(followUp.preset).toBeUndefined()
  expect(followUp.history[0]).toEqual({ role: 'user', text: 'Explain this', quotes: ['first'] })
})

it.each([429, 500, 'offline', 'bad frame', 'no model'])('E04 recovery after %s', async (failure) => {
  const mock = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementationOnce(async () => {
      if (failure === 'offline') throw Error('offline')
      if (typeof failure === 'number') return new Response('failed', { status: failure })
      return new Response(
        failure === 'bad frame'
          ? 'data: {oops}\n\n'
          : frame({ type: 'error', code: 'BTW_INTERNAL', message: 'no model' }),
      )
    })
    .mockResolvedValueOnce(answer())
  const s = setup()
  s.addQuoteToBtw({ text: 'excerpt' })
  s.submitQuestion('retry')
  await tick()
  const first = s.getSnapshot().turns[0]
  expect(first.status).toBe('error')
  expect(first.error).toBeTruthy()
  s.retryTurn(first.id)
  await tick()
  expect(mock).toHaveBeenCalledTimes(2)
  expect(mock.mock.calls[1][1]?.body).toBe(mock.mock.calls[0][1]?.body)
  expect(s.getSnapshot().turns[0].status).toBe('done')
})
