/**
 * Single draggable floating BTW card.
 * Strictly mutually exclusive with the Right Sidebar BTW tab (`state.mode === 'floating'`).
 */

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { CloseIcon, PanelRightIcon, SparkleIcon, TrashIcon } from './icons.tsx'
import type { TranslateFn } from './locales.ts'
import {
  clampCardPosition,
  computeFloatingCardPosition,
  type Point2D,
} from './selection.ts'
import type { BtwSessionStore } from './store.ts'
import { BtwThreadView } from './BtwThreadView.tsx'

export interface BtwFloatingCardProps {
  readonly store: BtwSessionStore
  readonly t: TranslateFn
}

export function BtwFloatingCard({ store, t }: BtwFloatingCardProps) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [dragging, setDragging] = useState(false)
  const dragOriginRef = useRef<{
    pointerX: number
    pointerY: number
    cardX: number
    cardY: number
  } | null>(null)

  const [computedPos, setComputedPos] = useState<Point2D>(() => {
    const vp = {
      width: typeof window !== 'undefined' ? window.innerWidth : 1280,
      height: typeof window !== 'undefined' ? window.innerHeight : 800,
    }
    return computeFloatingCardPosition(state.anchor, { width: 468, height: 440 }, vp)
  })

  useLayoutEffect(() => {
    const el = cardRef.current
    if (state.mode !== 'floating' || !el) return
    const fit = () => {
      const width = el.offsetWidth || 468
      const height = el.offsetHeight || 380
      const vp = { width: window.innerWidth, height: window.innerHeight }
      if (!state.dragPos) {
        setComputedPos(computeFloatingCardPosition(state.anchor, { width, height }, vp))
      } else if (!dragOriginRef.current) {
        const x = Math.max(0, Math.min(state.dragPos.x, vp.width - width - 8))
        const y = Math.max(0, Math.min(state.dragPos.y, vp.height - height - 8))
        if (x !== state.dragPos.x || y !== state.dragPos.y) store.setDragPosition({ x, y })
      }
    }
    fit()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit)
    observer?.observe(el)
    window.addEventListener('resize', fit)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [state.mode, state.anchor, state.dragPos, dragging, store])

  const effectivePos = state.dragPos ?? computedPos

  const onHeaderPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return
      if ((e.target as Element | null)?.closest('button')) return
      e.preventDefault()
      setDragging(true)
      dragOriginRef.current = {
        pointerX: e.clientX,
        pointerY: e.clientY,
        cardX: effectivePos.x,
        cardY: effectivePos.y,
      }
      const el = cardRef.current
      const width = el?.offsetWidth || 468
      const height = el?.offsetHeight || 440

      const onMove = (ev: PointerEvent) => {
        const origin = dragOriginRef.current
        if (!origin) return
        const next = clampCardPosition(
          {
            x: origin.cardX + (ev.clientX - origin.pointerX),
            y: origin.cardY + (ev.clientY - origin.pointerY),
          },
          { width, height },
          { width: window.innerWidth, height: window.innerHeight },
        )
        store.setDragPosition(next)
      }

      const onUp = () => {
        setDragging(false)
        dragOriginRef.current = null
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
      }

      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    },
    [effectivePos.x, effectivePos.y, store],
  )

  if (state.mode !== 'floating' || typeof document === 'undefined') return null

  const streaming = state.turns.some((turn) => turn.status === 'streaming')
  const hasContent = state.turns.length > 0 || state.pendingQuotes.length > 0
  const canPin = store.canPinSidebar()

  const headerSubtitle =
    state.turns.length > 0
      ? state.turns[0]!.question.replace(/\s+/g, ' ').slice(0, 32)
      : state.pendingQuotes.length > 0
        ? state.pendingQuotes[0]!.text.replace(/\s+/g, ' ').slice(0, 32)
        : t('brand.subtitle')

  return createPortal(
    <div
      ref={cardRef}
      className={`dsh-btw-card${dragging ? ' dsh-btw-card--dragging' : ''}`}
      data-dsh-btw-root="card"
      role="dialog"
      aria-label={t('brand.title')}
      style={{
        left: `${effectivePos.x}px`,
        top: `${effectivePos.y}px`,
      }}
    >
      <div className="dsh-btw-card-header" onPointerDown={onHeaderPointerDown}>
        <div className="dsh-btw-card-title-group">
          <span className="dsh-btw-badge">
            {streaming ? <span className="dsh-btw-live-dot" /> : <SparkleIcon size={11} />}
            <span>{t('brand.short')}</span>
          </span>
          <span className="dsh-btw-card-subtitle" title={headerSubtitle}>
            {headerSubtitle}
          </span>
        </div>

        <div className="dsh-btw-card-actions">
          <button
            type="button"
            className="dsh-btw-icon-btn"
            title={t('action.reset')}
            aria-label={t('action.reset')}
            disabled={!hasContent}
            onClick={() => store.resetConversation()}
          >
            <TrashIcon size={14} />
          </button>

          {canPin && (
            <button
              type="button"
              className="dsh-btw-icon-btn dsh-btw-icon-btn--accent"
              title={t('action.pinSidebar')}
              aria-label={t('action.pinSidebar')}
              onClick={() => store.pinToSidebar()}
            >
              <PanelRightIcon size={14} />
              <span>{t('action.pinSidebar')}</span>
            </button>
          )}

          <button
            type="button"
            className="dsh-btw-icon-btn"
            title={t('action.close')}
            aria-label={t('action.close')}
            onClick={() => store.closeFloating()}
          >
            <CloseIcon size={14} />
          </button>
        </div>
      </div>

      <BtwThreadView
        store={store}
        autoFocus
        t={t}
        onEscapeEmpty={() => store.closeFloating()}
      />
    </div>,
    document.body,
  )
}
