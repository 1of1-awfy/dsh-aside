// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { captureSource, resolveSource } from '../src/client/quote-source.ts'
import { extractChatSelection } from '../src/client/selection.ts'
import { BtwSessionStore } from '../src/client/store.ts'
import { encodeSseEvent } from '../src/protocol.ts'

afterEach(() => {
  window.getSelection()?.removeAllRanges()
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

function select(html: string, start: number, end: number) {
  document.body.innerHTML = `<main data-conversation-session="A" data-conversation-scroll>
    <article data-chat-flow><p>${html}</p></article></main>`
  const block = document.querySelector('p')!
  const range = document.createRange()
  range.setStart(block.firstChild!, start)
  range.setEnd(block.firstChild!, end)
  range.getBoundingClientRect = () => new DOMRect(10, 10, 50, 20)
  window.getSelection()!.addRange(range)
  return { block, range }
}

it('finds the selected duplicate after inline markup changes, including UTF-16 offsets', () => {
  const text = '🔁 Map → Map'
  const { block } = select(text, text.lastIndexOf('Map'), text.length)
  const source = extractChatSelection(window, 'A')!.source!
  window.getSelection()!.removeAllRanges()
  block.innerHTML = '🔁 Map → <b>M</b><code>ap</code>'
  const resolved = resolveSource(source, 'A')!
  expect(resolved.toString()).toBe('Map')
  expect(resolved.startContainer).toBe(block.querySelector('b')!.firstChild)
  expect(resolved.endContainer).toBe(block.querySelector('code')!.firstChild)
})

it('trims and clips the highlighted range like the quote, including a selection across nodes', () => {
  const { block, range } = select('  first <em>and second</em>', 0, 8)
  range.setEnd(block.querySelector('em')!.firstChild!, 10)
  const source = captureSource(range, 9)!
  expect(resolveSource(source, 'A')?.toString()).toBe('first and')
})

it('never searches another turn or session when the source changes or unmounts', () => {
  const { block } = select('example', 0, 7)
  const source = extractChatSelection(window, 'A')!.source!
  expect(extractChatSelection(window, 'B')).toBeNull()
  expect(resolveSource(source, 'B')).toBeNull()
  const port = document.querySelector('main')!
  port.dataset.conversationSession = 'B'
  expect(resolveSource(source, 'A')).toBeNull()
  port.dataset.conversationSession = 'A'
  block.after(block.cloneNode(true))
  block.textContent = 'changed'
  expect(resolveSource(source, 'A')).toBeNull()
  block.remove()
  expect(resolveSource(source, 'A')).toBeNull()
})

it('excludes the main composer even inside the DSH conversation scroll port', () => {
  const { block } = select('unsent draft', 0, 6)
  block.dataset.conversationRegion = 'composer'
  expect(extractChatSelection(window, 'A')).toBeNull()
})

it.each(['selection', 'conversation'] as const)('keeps anchors local across %s turns', async scope => {
  select('example PRIVATE', 0, 7)
  const selection = extractChatSelection(window, 'A')!
  const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
    new Response(encodeSseEvent({ type: 'text-delta', text: 'OK' }) +
      encodeSseEvent({ type: 'done', finishKind: 'stop' })))
  const store = new BtwSessionStore({ sessionId: 'A' })
  store.setScope(scope)
  store.addQuoteToBtw(selection)
  const pending = store.getSnapshot().pendingQuotes[0]!
  expect(pending.source).toBe(selection.source)
  store.submitQuestion('explain')
  await vi.waitFor(() => expect(store.getSnapshot().turns[0]?.status).toBe('done'))
  expect(store.getSnapshot().turns[0]?.quotes[0]?.source).toBe(pending.source)
  store.submitQuestion('more')
  expect(fetch).toHaveBeenCalledTimes(2)
  for (const [, init] of fetch.mock.calls) {
    const payload = String(init?.body)
    expect(payload).not.toMatch(/"source"|"offset"|"exact"|"block"/)
    if (scope === 'selection') expect(payload).not.toContain('PRIVATE')
  }
  expect(JSON.parse(String(fetch.mock.calls[1]![1]?.body)).history[0].quotes).toEqual(['example'])
  store.dispose()
})
