/**
 * Per-session overlay controller mounted in `conversation.input.overlay`.
 *
 * Responsibilities:
 * 1. Bridges DSH's `inputActions.setDraft` & live draft text into `BtwSessionStore`.
 * 2. Watches text selections inside the chat transcript and renders the 2-button
 *    `SelectionCapsule` ("追问" -> BTW, "引用" -> Main Composer).
 * 3. Handles shortcuts:
 *    - `⌘J` / `Ctrl+J`: quote current selection into BTW (or toggle BTW window).
 *    - `Esc`: close floating BTW card when active.
 * 4. Renders the single `BtwFloatingCard` (when `mode === 'floating'`) plus toast feedback.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type { InputState } from '@deepseek-ai/dsh-client-ui-conversation/client'
import {
  fallbackTranslate,
  formatMessage,
  type InlineBtwLocaleKey,
  type LOCALE_NS,
  type TranslateFn,
} from './locales.ts'
import { extractChatSelection, type ChatSelection } from './selection.ts'
import type { BtwSessionStore } from './store.ts'
import { SelectionCapsule } from './SelectionCapsule.tsx'
import { BtwFloatingCard } from './BtwFloatingCard.tsx'

export type BtwOverlayHostProps = PropsRuntime<'conversation.input.overlay'> &
  PropsLocale<typeof LOCALE_NS> & {
    readonly store: BtwSessionStore
  }

export function BtwOverlayHost({
  inputActions,
  useInput,
  t: slotT,
  store,
}: BtwOverlayHostProps) {
  const t: TranslateFn = useCallback(
    (key: InlineBtwLocaleKey, params?: Record<string, string | number>) => {
      if (slotT) {
        return formatMessage(slotT(key), params)
      }
      return fallbackTranslate(key, params)
    },
    [slotT],
  )

  const draft = useInput((s: InputState) => s.draft)
  const draftRef = useRef(draft)
  draftRef.current = draft

  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const [selection, setSelection] = useState<ChatSelection | null>(null)

  useEffect(() => {
    store.setComposerBridge({
      setDraft: (text) => inputActions.setDraft(text),
      getDraft: () => draftRef.current,
      focus: () => {
        const el = document.querySelector<HTMLElement>(
          '[data-composer-card] [contenteditable="true"], [data-composer-input] [contenteditable="true"], [data-composer-card] textarea',
        )
        el?.focus()
      },
    })
    return () => {
      store.setComposerBridge(null)
    }
  }, [store, inputActions])

  useEffect(() => {
    setSelection(null)
    let timer: ReturnType<typeof setTimeout> | null = null

    const refreshSelection = () => {
      if (timer !== null) clearTimeout(timer)
      timer = setTimeout(() => {
        timer = null
        setSelection(extractChatSelection(window, store.sessionId))
      }, 24)
    }

    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Element | null
      if (target?.closest('[data-dsh-btw-root="capsule"]')) return
      setSelection(null)
    }

    const onSelectionChange = () => {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed) {
        setSelection(null)
      }
    }

    const onScroll = () => {
      setSelection(null)
    }

    document.addEventListener('mouseup', refreshSelection)
    document.addEventListener('keyup', refreshSelection)
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('selectionchange', onSelectionChange)
    window.addEventListener('scroll', onScroll, true)

    return () => {
      if (timer !== null) clearTimeout(timer)
      document.removeEventListener('mouseup', refreshSelection)
      document.removeEventListener('keyup', refreshSelection)
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('selectionchange', onSelectionChange)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [store])

  const clearNativeSelection = () => {
    try {
      window.getSelection()?.removeAllRanges()
    } catch {
      // Ignore selection clear errors in restricted environments.
    }
  }

  const handleAskBtw = useCallback(
    (sel: ChatSelection) => {
      setSelection(null)
      clearNativeSelection()
      const res = store.addQuoteToBtw(
        {
          text: sel.text,
          source: sel.source,
          ...(sel.context !== undefined ? { context: sel.context } : {}),
        },
        sel.rect,
      )
      if (res.status === 'added' && res.count > 1) {
        store.showToast(t('quote.stackedToast', { n: res.count }))
      } else if (res.status === 'duplicate') {
        store.showToast(t('quote.duplicateToast'))
      } else if (res.status === 'limit') {
        store.showToast(t('quote.limitToast'))
      }
    },
    [store, t],
  )

  const handleQuoteToMain = useCallback(
    (sel: ChatSelection) => {
      setSelection(null)
      clearNativeSelection()
      store.quoteToMainComposer(sel.text, t('action.quotedMain'))
    },
    [store, t],
  )

  // Global shortcuts:
  // - Cmd+J / Ctrl+J: quote selection into BTW (or toggle BTW surface)
  // - Escape: close floating BTW card when focus is outside its textarea
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return

      if (e.key === 'Escape' && store.getSnapshot().mode === 'floating') {
        const active = document.activeElement
        if (active && active.closest('[data-dsh-btw-root="card"] textarea')) return
        store.closeFloating()
        return
      }

      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
      if (e.key.toLowerCase() !== 'j') return
      e.preventDefault()

      const liveSelection = extractChatSelection(window)
      if (liveSelection) {
        const owner = liveSelection.source?.session
        if (owner && owner !== store.sessionId) return
        handleAskBtw(liveSelection)
        return
      }
      store.toggle(null)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [store, handleAskBtw])

  return (
    <>
      {selection !== null && (
        <SelectionCapsule
          selection={selection}
          pendingCount={state.pendingQuotes.length}
          t={t}
          onAskBtw={handleAskBtw}
          onQuoteToMain={handleQuoteToMain}
        />
      )}

      <BtwFloatingCard store={store} t={t} />

      {state.toast !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="dsh-btw-toast" data-dsh-btw-root="toast" role="status" aria-live="polite">
            {state.toast.message}
          </div>,
          document.body,
        )}
    </>
  )
}
