import { afterEach, expect, it, vi } from 'vitest'
import { setImmediate as tick } from 'node:timers/promises'
import { BtwSessionStore, formatDraftInsertion } from '../src/client/store.ts'
import { encodeSseEvent as frame } from '../src/protocol.ts'
const reply = (text: string) =>
  new Response(
    frame({ type: 'reasoning-delta', text: 'r' }) +
      frame({ type: 'usage', usage: { inputTokens: 1, outputTokens: 2 } }) +
      frame({ type: 'text-delta', text }) +
      frame({ type: 'done', finishKind: 'stop' }),
  )
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('F05 switch drops prior history, keeps intentional quotes and strips surrounding text', async () => {
  const request = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => reply('fresh'))
  const s = new BtwSessionStore({ sessionId: 'test' })
  s.submitQuestion('old')
  await tick()
  s.setScope('selection')
  s.setScope('selection')
  s.submitQuestion('no excerpt')
  expect(request).toHaveBeenCalledTimes(1)
  s.addQuoteToBtw({ text: 'chosen', context: 'PRIVATE' })
  s.submitQuestion('first')
  await tick()
  s.submitQuestion('second')
  await tick()
  expect(request).toHaveBeenCalledTimes(3)
  for (const [, opts] of request.mock.calls.slice(1)) {
    expect(String(opts?.body)).not.toMatch(/old|PRIVATE/)
    expect(String(opts?.body)).toContain('chosen')
  }
  s.addQuoteToBtw({ text: 'keep me' })
  s.setScope('conversation')
  expect(s.getSnapshot().turns).toHaveLength(0)
  expect(s.getSnapshot().pendingQuotes[0]?.text).toBe('keep me')
  s.dispose()
})

it('V05 A04 interleaved sessions never mix answers, quotes, drafts, history or abort signals', async () => {
  let release!: (response: Response) => void
  const mock = vi
    .spyOn(globalThis, 'fetch')
    .mockReturnValueOnce(
      new Promise<Response>((r) => {
        release = r
      }),
    )
    .mockImplementation(async () => reply('B_REPLY'))
  const [a, b] = ['A', 'B'].map((sessionId) => new BtwSessionStore({ sessionId }))
  let draftA = 'A_DRAFT',
    draftB = 'B_DRAFT'
  a.setComposerBridge({
    getDraft: () => draftA,
    setDraft: (v) => {
      draftA = v
    },
  })
  b.setComposerBridge({
    getDraft: () => draftB,
    setDraft: (v) => {
      draftB = v
    },
  })
  a.addQuoteToBtw({ text: 'A_Q' })
  a.submitQuestion('A_TEXT')
  b.addQuoteToBtw({ text: 'B_Q' })
  b.submitQuestion('B_TEXT')
  await tick()
  release(reply('A_REPLY'))
  await tick()
  a.insertToMainComposer(a.getSnapshot().turns[0].answer, undefined, 'ok')
  b.insertToMainComposer(b.getSnapshot().turns[0].answer, undefined, 'ok')
  expect(draftA).toBe('A_DRAFT\n\nA_REPLY')
  expect(draftB).toBe('B_DRAFT\n\nB_REPLY')
  b.submitQuestion('B_2')
  a.resetConversation()
  await tick()
  expect(mock.mock.calls[2][1]?.signal?.aborted).toBe(false)
  expect(JSON.stringify(b.getSnapshot())).not.toContain('A_')
  for (const [, opts] of mock.mock.calls) {
    const body = String(opts?.body)
    expect(body).not.toContain(JSON.parse(body).sessionId === 'A' ? 'B_' : 'A_')
  }
  a.dispose()
  b.dispose()
})

it('V04 F02 F03 quote limits, draft insertion, ten round trips and toast cleanup', async () => {
  vi.useFakeTimers()
  const open = vi.fn(),
    close = vi.fn()
  const s = new BtwSessionStore({
    sessionId: 'A',
    openSidebarTab: open,
    closeSidebarTab: close,
    canPinSidebar: () => true,
  })
  expect(s.canPinSidebar()).toBe(true)
  expect(s.insertToMainComposer('a', undefined, '')).toBe(false)
  expect(s.quoteToMainComposer('a', '')).toBe(false)
  s.toggle()
  s.toggle()
  s.setDragPosition({ x: 1, y: 2 })
  for (let n = 1; n <= 8; n++) s.addQuoteToBtw({ text: String(n) })
  expect(s.addQuoteToBtw({ text: '  2 ' }).status).toBe('duplicate')
  expect(s.addQuoteToBtw({ text: '9' }).status).toBe('limit')
  s.removePendingQuote(s.getSnapshot().pendingQuotes[2].id)
  s.addQuoteToBtw({ text: '9' })
  for (let n = 0; n < 10; n++) {
    s.pinToSidebar()
    s.onSidebarTabMounted('tab')
    s.open()
    s.popOutToFloating()
    expect(s.getSnapshot().mode).toBe('floating')
    expect(s.getSnapshot().pendingQuotes.map((q) => q.text)).toEqual([
      '1',
      '2',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
    ])
  }
  s.clearPendingQuotes()
  expect(s.getSnapshot().pendingQuotes).toHaveLength(0)
  s.pinToSidebar()
  s.onSidebarTabMounted('tab')
  s.toggle()
  expect(close).toHaveBeenCalledTimes(11)
  let draft = '一\n二'
  s.setComposerBridge({
    getDraft: () => draft,
    setDraft: (v) => {
      draft = v
    },
    focus: vi.fn(),
  })
  s.quoteToMainComposer('引文', 'ok')
  s.insertToMainComposer('结论', undefined, 'ok')
  expect(draft).toBe('一\n二\n\n> 引文\n\n结论')
  expect(formatDraftInsertion('', 'answer', 'a'.repeat(130))).toContain('…')
  expect(formatDraftInsertion('', 'answer', ['one', 'two'])).toContain('[#2]')
  vi.advanceTimersByTime(2300)
  expect(s.getSnapshot().toast).toBeNull()
  s.dispose()
})
