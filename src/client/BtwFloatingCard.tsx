/** A single floating surface. Pointer capture keeps drags local to the card. */
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import {
  CloseIcon, PanelRightIcon, SparkleIcon, TrashIcon,
  LayoutIcon, MinimizeIcon, GripIcon, ChevronDownIcon,
} from './icons.tsx'
import type { TranslateFn } from './locales.ts'
import { clampCardPosition, computeFloatingCardPosition } from './selection.ts'
import { compactView, fitSize, type Size, type Layout } from './layout.ts'
import type { BtwSessionStore } from './store.ts'
import { BtwThreadView } from './BtwThreadView.tsx'

export interface BtwFloatingCardProps {
  readonly store: BtwSessionStore
  readonly t: TranslateFn
}

function viewport() {
  return { width: window.innerWidth, height: window.innerHeight }
}

interface Gesture {
  id: number
  x: number
  y: number
  box: DOMRect
  resize: boolean
  preview: Layout
}

export function BtwFloatingCard({ store, t }: BtwFloatingCardProps) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return state.mode === 'floating' ? <FloatingSurface store={store} t={t} /> : null
}

function FloatingSurface({ store, t }: BtwFloatingCardProps) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const cardRef = useRef<HTMLDivElement>(null)
  const [vp, setVp] = useState(viewport)
  const [height, setHeight] = useState(380)
  const [collapsed, setCollapsed] = useState(false)
  const [gesture, setGesture] = useState<Gesture | null>(null)
  const compact = compactView(vp)
  const layout = gesture?.preview ?? state.layout
  const size = !compact && layout.size ? fitSize(layout.size, vp) : null
  const width = size?.width ?? Math.min(compact ? 440 : 468, vp.width - 16)
  const box = { width, height }
  const auto = compact && !state.anchor
    ? { x: Math.round((vp.width - width) / 2), y: vp.height - height - 8 }
    : computeFloatingCardPosition(state.anchor, box, vp)
  const manual = !compact && layout.position && clampCardPosition(layout.position, box, vp)
  const a = state.anchor
  // A remembered location must not hide the next line of a new excerpt.
  const obstructs = manual && a && manual.x < a.right + 12 && manual.x + width > a.left - 12 &&
    manual.y < a.bottom + 60 && manual.y + height > a.top
  const pos = manual && (!obstructs || gesture || !state.pendingQuotes.length) ? manual : auto

  useLayoutEffect(() => {
    const el = cardRef.current!
    const measure = () => setHeight(el.offsetHeight)
    const resize = () => {
      setVp(viewport())
      setGesture(null)
      measure()
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(el)
    window.addEventListener('resize', resize)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [])

  useLayoutEffect(() => {
    if (state.pendingQuotes.length || state.turns.length) setCollapsed(false)
  }, [state.pendingQuotes, state.turns.length])

  const start = (e: PointerEvent<HTMLElement>, resize: boolean) => {
    if (compact || gesture || e.button !== 0 || !e.isPrimary) return
    if (!resize && (e.target as Element).closest('button')) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setGesture({
      id: e.pointerId, x: e.clientX, y: e.clientY,
      box: cardRef.current!.getBoundingClientRect(), resize, preview: state.layout,
    })
  }

  const move = (e: PointerEvent) => {
    if (!gesture || gesture.id !== e.pointerId) return
    const dx = e.clientX - gesture.x
    const dy = e.clientY - gesture.y
    const b = gesture.box
    const preview: Layout = gesture.resize
      ? { ...state.layout, size: fitSize({ width: b.width + dx, height: b.height + dy }, vp),
          position: { x: b.left, y: b.top } }
      : { ...state.layout, position: clampCardPosition({ x: b.left + dx, y: b.top + dy }, b, vp) }
    setGesture({ ...gesture, preview })
  }

  const finish = (e: PointerEvent) => {
    if (!gesture || gesture.id !== e.pointerId) return
    if (e.type === 'pointerup' && state.layout !== gesture.preview) store.setLayout(gesture.preview)
    setGesture(null)
  }

  const reset = () => {
    setGesture(null)
    setCollapsed(false)
    store.setLayout({})
  }

  const minimizeLabel = t(collapsed ? 'action.restore' : 'action.minimize')
  const dragging = gesture !== null
  const streaming = state.turns.some((turn) => turn.status === 'streaming')
  const hasContent = state.turns.length > 0 || state.pendingQuotes.length > 0 || Boolean(state.questionDraft)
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
      data-compact={compact}
      data-collapsed={collapsed}
      data-short={compact || (size && size.height < 480) || undefined}
      onPointerMove={move}
      onPointerUp={finish}
      onLostPointerCapture={finish}
      onPointerCancel={finish}
      aria-label={t('brand.title')}
      style={{
        left: pos.x, top: pos.y, width,
        height: collapsed ? 'auto' : size?.height,
        maxHeight: compact ? Math.min(350, Math.floor(vp.height / 2)) : size ? vp.height - 16 : undefined,
      }}
    >
      <div className="dsh-btw-card-header" onPointerDown={e => start(e, false)}>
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
          {!compact && (state.layout.size || state.layout.position) && (
            <button type="button" className="dsh-btw-icon-btn" aria-label={t('action.autoLayout')}
              title={t('action.autoLayout')} onClick={reset}>
              <LayoutIcon size={15} />
            </button>
          )}
          <button type="button" className="dsh-btw-icon-btn" title={minimizeLabel}
            aria-label={minimizeLabel} aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <ChevronDownIcon size={15} /> : <MinimizeIcon size={15} />}
          </button>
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

          {canPin && !compact && (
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

      {!collapsed && (
        <BtwThreadView store={store} autoFocus t={t} onEscapeEmpty={() => store.closeFloating()} />
      )}
      {!compact && !collapsed && (
        <button type="button" className="dsh-btw-grip" title={t('action.resize')}
          aria-label={t('action.resize')} onPointerDown={e => start(e, true)}
          onKeyDown={e => {
            if (e.key === 'Home') {
              e.preventDefault()
              reset()
              return
            }
            const dx = e.key === 'ArrowRight' ? 16 : e.key === 'ArrowLeft' ? -16 : 0
            const dy = e.key === 'ArrowDown' ? 16 : e.key === 'ArrowUp' ? -16 : 0
            if (!dx && !dy) return
            e.preventDefault()
            store.setLayout({ position: pos, size: fitSize({ width: width + dx, height: height + dy }, vp) })
          }}>
          <GripIcon size={14} />
        </button>
      )}
    </div>,
    document.body,
  )
}
