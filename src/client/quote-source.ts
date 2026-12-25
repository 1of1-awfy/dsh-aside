/** Local-only position in the original message. Do not retain a detached conversation. */
export interface QuoteSource {
  readonly block: WeakRef<Element>
  readonly session: string | null
  readonly offset: number
  readonly exact: string
}

const highlightName = 'dsh-btw-source'
const duration = 2500

export function conversationSession(el: Element): string | null {
  return el.closest('[data-conversation-session]')?.getAttribute('data-conversation-session') ?? null
}

/** DOM offsets survive syntax highlighting that splits a code line into new text nodes. */
export function captureSource(range: Range, limit: number): QuoteSource | undefined {
  const node = range.commonAncestorContainer
  const el = node.nodeType === Node.ELEMENT_NODE ? node as Element : node.parentElement
  const block = el?.closest('p, pre, li, td, th, blockquote, [data-chat-turn], [data-chat-flow], [data-conversation-scroll]')
  const raw = range.toString()
  const exact = raw.trim().slice(0, limit)
  if (!block || !exact) return undefined

  const before = range.cloneRange()
  before.selectNodeContents(block)
  before.setEnd(range.startContainer, range.startOffset)
  return {
    block: new WeakRef(block),
    session: conversationSession(block),
    offset: before.toString().length + raw.length - raw.trimStart().length,
    exact,
  }
}

/** Never guess by searching the whole page: quotes and other turns can repeat the same text. */
export function resolveSource(source: QuoteSource, sessionId: string): Range | null {
  const block = source.block.deref()
  if (!block?.isConnected || conversationSession(block) !== source.session) return null
  if (source.session !== null && source.session !== sessionId) return null
  if (!block.closest('[data-chat-turn], [data-chat-flow], [data-conversation-scroll]')) return null

  const range = block.ownerDocument.createRange()
  const walker = block.ownerDocument.createTreeWalker(block, NodeFilter.SHOW_TEXT)
  const end = source.offset + source.exact.length
  let pos = 0
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const next = pos + (node as Text).length
    if (pos <= source.offset && source.offset < next) range.setStart(node, source.offset - pos)
    if (end <= next) {
      range.setEnd(node, end - pos)
      return range.toString() === source.exact ? range : null
    }
    pos = next
  }
  return null
}

/** Center the selected line even if its enclosing code block spans several screens. */
function scrollToRange(range: Range, card?: DOMRect): void {
  const start = range.startContainer.parentElement!
  start.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
  const port = start.closest('[data-conversation-scroll]')
  // A long code line may be clipped inside its own scrollable <pre>.
  const pre = start.closest('pre')
  if (pre && (pre.scrollWidth > pre.clientWidth || pre.scrollHeight > pre.clientHeight)) {
    const box = pre.getBoundingClientRect()
    const line = range.getClientRects()[0]!
    pre.scrollBy({
      left: line.left < box.left || line.right > box.right ? line.left - box.left - 12 : 0,
      top: line.top - box.top - (pre.clientHeight - line.height) / 2,
      behavior: 'instant',
    })
  }
  const bounds = port?.getBoundingClientRect()
  const line = range.getClientRects()[0]!
  let top = Math.max(bounds?.top ?? 0, 0)
  let bottom = Math.min(bounds?.bottom ?? innerHeight, innerHeight)
  const composer = port?.querySelector('[data-composer-seat]')?.getBoundingClientRect()
  if (composer && composer.height && composer.bottom > top) bottom = Math.min(bottom, composer.top)
  if (card && line.right > card.left && line.left < card.right) {
    // A narrow screen may leave room for the source only above or below the floating card.
    if (card.top - top >= bottom - card.bottom) bottom = Math.min(bottom, card.top)
    else top = Math.max(top, card.bottom)
  }
  if (bottom > top) {
    (port ?? window).scrollBy({ top: (line.top + line.bottom - top - bottom) / 2, behavior: 'instant' })
  }
}

/** Highlight without changing the user's selection or editing the host's React tree. */
export function revealSource(source: QuoteSource, sessionId: string, card?: DOMRect): (() => void) | null {
  const range = resolveSource(source, sessionId)
  if (!range || !range.getClientRects().length) return null
  scrollToRange(range, card)
  if (typeof Highlight === 'undefined' || !globalThis.CSS?.highlights) {
    const animation = range.startContainer.parentElement!.animate(
      [{ backgroundColor: '#ffd666' }, { backgroundColor: 'transparent' }], duration,
    )
    return () => animation.cancel()
  }

  let mark: Highlight | null = new Highlight(range)
  CSS.highlights.set(highlightName, mark)
  const clear = () => {
    if (CSS.highlights.get(highlightName) === mark) CSS.highlights.delete(highlightName)
    mark = null
  }
  const timer = setTimeout(clear, duration)
  return () => {
    clearTimeout(timer)
    clear()
  }
}
