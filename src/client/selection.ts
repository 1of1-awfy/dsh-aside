/**
 * DOM selection extraction and viewport-safe floating geometry helpers.
 */

import { captureSource, conversationSession, type QuoteSource } from './quote-source.ts'

export interface AnchorRect {
  readonly top: number
  readonly left: number
  readonly bottom: number
  readonly right: number
  readonly width: number
  readonly height: number
}

export interface ChatSelection {
  readonly text: string
  readonly context?: string
  readonly source?: QuoteSource
  readonly rect: AnchorRect
}

export interface Point2D {
  readonly x: number
  readonly y: number
}

const MIN_SELECTION_LENGTH = 2
const MAX_SELECTION_TEXT = 4_000
const MAX_SURROUNDING_CONTEXT = 1_800

function elementFromNode(node: Node | null): Element | null {
  if (node === null) return null
  if (node.nodeType === Node.ELEMENT_NODE) return node as Element
  return node.parentElement
}

function isExcludedElement(el: Element | null): boolean {
  if (el === null) return true
  if (el.closest('[data-dsh-btw-root]')) return true
  if (el.closest('[data-composer-seat], [data-conversation-region="composer"]')) return true
  if (el.closest('[data-composer-card]')) return true
  if (el.closest('[data-composer-input]')) return true
  if (el.closest('textarea, input, select, [contenteditable="true"], [role="dialog"]')) return true
  return false
}

function findTranscriptAncestor(el: Element | null): Element | null {
  if (el === null) return null
  return (
    el.closest('[data-chat-flow]') ??
    el.closest('[data-conversation-scroll]') ??
    el.closest('[data-chat-turn]')
  )
}

function extractSurroundingContext(anchorEl: Element, selectedText: string): string | undefined {
  const container =
    anchorEl.closest('[data-chat-flow]') ??
    anchorEl.closest('[data-chat-turn]') ??
    anchorEl.closest('pre, blockquote, p, li, article')
  if (!container) return undefined
  const full = (container.textContent ?? '').replace(/\s+/g, ' ').trim()
  if (full.length === 0 || full === selectedText) return undefined
  if (full.length <= MAX_SURROUNDING_CONTEXT) return full

  const idx = full.indexOf(selectedText.slice(0, 64))
  if (idx === -1) {
    return full.slice(0, MAX_SURROUNDING_CONTEXT)
  }
  const half = Math.floor((MAX_SURROUNDING_CONTEXT - selectedText.length) / 2)
  const start = Math.max(0, idx - Math.max(200, half))
  const end = Math.min(full.length, start + MAX_SURROUNDING_CONTEXT)
  const slice = full.slice(start, end)
  return `${start > 0 ? '…' : ''}${slice}${end < full.length ? '…' : ''}`
}

/**
 * Inspect the browser's current text selection and return a structured `ChatSelection`
 * if and only if the user highlighted readable text inside the conversation transcript.
 */
export function extractChatSelection(
  win: Window = window,
  sessionId?: string,
): ChatSelection | null {
  const sel = win.getSelection()
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null

  const text = sel.toString().trim()
  if (text.length < MIN_SELECTION_LENGTH) return null

  const anchorEl = elementFromNode(sel.anchorNode)
  const focusEl = elementFromNode(sel.focusNode)
  if (isExcludedElement(anchorEl) || isExcludedElement(focusEl)) return null

  const range = sel.getRangeAt(0)
  const transcriptEl = findTranscriptAncestor(elementFromNode(range.commonAncestorContainer))
  if (!transcriptEl) return null
  const owner = conversationSession(transcriptEl)
  if (owner !== null && sessionId !== undefined && owner !== sessionId) return null

  let rawRect = range.getBoundingClientRect()
  if (rawRect.width === 0 && rawRect.height === 0) {
    const first = range.getClientRects()[0]
    if (!first) return null
    rawRect = first
  }
  if (rawRect.width === 0 && rawRect.height === 0) return null

  const clippedText = text.slice(0, MAX_SELECTION_TEXT)
  const context = anchorEl ? extractSurroundingContext(anchorEl, clippedText) : undefined

  return {
    text: clippedText,
    source: captureSource(range, MAX_SELECTION_TEXT),
    ...(context !== undefined ? { context } : {}),
    rect: {
      top: rawRect.top,
      left: rawRect.left,
      bottom: rawRect.bottom,
      right: rawRect.right,
      width: rawRect.width,
      height: rawRect.height,
    },
  }
}

/**
 * Position the selection capsule right above (or below if near viewport top) the highlighted text.
 */
export function computeCapsulePosition(
  anchor: AnchorRect,
  capsule: { readonly width: number; readonly height: number },
  viewport: { readonly width: number; readonly height: number },
): Point2D {
  const margin = 10
  const gap = 8

  const centerX = anchor.left + anchor.width / 2
  const x = Math.max(
    margin,
    Math.min(viewport.width - capsule.width - margin, centerX - capsule.width / 2),
  )

  const aboveY = anchor.top - capsule.height - gap
  const belowY = anchor.bottom + gap
  const y =
    aboveY >= margin
      ? aboveY
      : Math.min(viewport.height - capsule.height - margin, Math.max(margin, belowY))

  return { x: Math.round(x), y: Math.round(y) }
}

/** Keep the selected line and the following line available for another drag. */
export function computeFloatingCardPosition(
  anchor: AnchorRect | null,
  card: { width: number; height: number },
  viewport: { width: number; height: number },
): Point2D {
  const right = viewport.width - card.width
  const bottom = viewport.height - card.height
  if (!anchor) return clampCardPosition({ x: right - 24, y: bottom - 96 }, card, viewport)

  // Use the far edge so that subsequent lines of unequal length remain readable.
  const gap = 12
  const y = anchor.top - 56
  if (right - 16 >= anchor.right + gap) {
    return clampCardPosition({ x: right - 16, y }, card, viewport)
  }
  if (anchor.left >= card.width + gap + 16) {
    return clampCardPosition({ x: 16, y }, card, viewport)
  }
  const above = anchor.top - gap - card.height
  const below = anchor.bottom + Math.max(56, anchor.height * 2) + gap
  return clampCardPosition({
    x: right / 2,
    y: above >= 8 || (below > bottom - 8 && anchor.top > viewport.height - anchor.bottom)
      ? 8 : bottom - 8,
  }, card, viewport)
}

/** Keep the complete surface reachable even after a viewport change. */
export function clampCardPosition(
  point: Point2D,
  card: { width: number; height: number },
  viewport: { width: number; height: number },
): Point2D {
  return {
    x: Math.max(8, Math.min(Math.round(point.x), viewport.width - card.width - 8)),
    y: Math.max(8, Math.min(Math.round(point.y), viewport.height - card.height - 8)),
  }
}
