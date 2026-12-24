/**
 * Floating toolbar with two core actions and contextual quick questions:
 * - "追问 / Ask BTW" (`⌘J` / `Ctrl+J`): quotes/stacks the excerpt into the sole BTW conversation.
 * - "引用 / Quote": inserts the excerpt directly into the main composer as a Markdown blockquote.
 */

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { QuoteIcon, SparkleIcon } from './icons.tsx'
import type { TranslateFn } from './locales.ts'
import { computeCapsulePosition, type ChatSelection, type Point2D } from './selection.ts'

export interface SelectionCapsuleProps {
  readonly selection: ChatSelection
  readonly pendingCount: number
  readonly t: TranslateFn
  readonly onAskBtw: (selection: ChatSelection) => void
  readonly onQuoteToMain: (selection: ChatSelection) => void
  readonly children?: ReactNode
}

const isMac =
  typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)

export function SelectionCapsule({
  selection,
  pendingCount,
  t,
  onAskBtw,
  onQuoteToMain,
  children,
}: SelectionCapsuleProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = useState<Point2D>(() =>
    computeCapsulePosition(
      selection.rect,
      { width: 186, height: 38 },
      {
        width: typeof window !== 'undefined' ? window.innerWidth : 1280,
        height: typeof window !== 'undefined' ? window.innerHeight : 800,
      },
    ),
  )

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const position = () => {
      // offsetWidth/Height ignore the pop-in transform, including when actions wrap.
      setPos(computeCapsulePosition(
        selection.rect,
        { width: el.offsetWidth, height: el.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
      ))
    }
    position()
    window.addEventListener('resize', position)
    return () => window.removeEventListener('resize', position)
  }, [selection.rect, pendingCount])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={ref}
      className="dsh-btw-capsule"
      data-dsh-btw-root="capsule"
      role="toolbar"
      aria-label={t('brand.title')}
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      // Prevent mouseDown from collapsing the browser text selection before click runs.
      onMouseDown={(e) => {
        e.preventDefault()
      }}
    >
      <button
        type="button"
        className="dsh-btw-capsule-btn dsh-btw-capsule-btn--primary"
        title={t('capsule.askTitle')}
        onClick={() => onAskBtw(selection)}
      >
        <SparkleIcon size={13} />
        <span>{t('capsule.ask')}</span>
        {pendingCount > 0 && <span className="dsh-btw-capsule-count">{pendingCount}</span>}
        <span className="dsh-btw-capsule-kbd">{isMac ? '⌘J' : 'Ctrl+J'}</span>
      </button>

      <span className="dsh-btw-capsule-sep" aria-hidden="true" />

      <button
        type="button"
        className="dsh-btw-capsule-btn"
        title={t('capsule.quoteTitle')}
        onClick={() => onQuoteToMain(selection)}
      >
        <QuoteIcon size={13} />
        <span>{t('capsule.quote')}</span>
      </button>
      {children}
    </div>,
    document.body,
  )
}
