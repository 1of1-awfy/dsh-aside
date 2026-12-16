/**
 * Single native Right Sidebar tab (`sidebar.right.pane.tab`) and live chip title
 * (`sidebar.right.pane.tab.title`) for the session's sole BTW conversation.
 *
 * Mounting this tab switches the store to `mode: 'sidebar'` (closing any floating card);
 * clicking "浮窗打开" closes this sidebar tab and switches back to `mode: 'floating'`.
 */

import { useEffect, useSyncExternalStore } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type { UseSidebarRightTabInfo } from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import { PopOutIcon, SparkleIcon, TrashIcon } from './icons.tsx'
import { fallbackTranslate, type LOCALE_NS, type TranslateFn } from './locales.ts'
import type { BtwSessionStore } from './store.ts'
import { BtwThreadView } from './BtwThreadView.tsx'

export type BtwSidebarTabProps = PropsRuntime<'sidebar.right.pane.tab'> &
  PropsLocale<typeof LOCALE_NS> & {
    readonly useTabInfo: UseSidebarRightTabInfo
    readonly store: BtwSessionStore
  }

export type BtwSidebarTabTitleProps = PropsRuntime<'sidebar.right.pane.tab.title'> &
  PropsLocale<typeof LOCALE_NS> & {
    readonly useTabInfo: UseSidebarRightTabInfo
    readonly store: BtwSessionStore
  }

/** Live chip title for the single Right Sidebar BTW tab. */
export function BtwSidebarTabTitle({ useTabInfo, t: slotT, store }: BtwSidebarTabTitleProps) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  useTabInfo()
  const t: TranslateFn = slotT ?? fallbackTranslate

  const streaming = state.turns.some((turn) => turn.status === 'streaming')
  const label = t('sidebar.tabTitle')

  return (
    <span className="dsh-btw-tab-title" title={label}>
      {streaming ? <span className="dsh-btw-live-dot" /> : <SparkleIcon size={13} />}
      <span className="dsh-btw-tab-title-text">{label}</span>
    </span>
  )
}

/** Single Right Sidebar tab body synced strictly with `BtwSessionStore`. */
export function BtwSidebarTab({ useTabInfo, t: slotT, store }: BtwSidebarTabProps) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const { tab } = useTabInfo()
  const tabId = String(tab.id)
  const tabSignal = tab.signal
  const tabActions = tab.actions
  const t: TranslateFn = slotT ?? fallbackTranslate

  // Register this sidebar tab as active (and ensure no floating card coexists).
  useEffect(() => {
    store.onSidebarTabMounted(tabId)
  }, [tabId, store])

  // Sync back to `closed` when the native Right Sidebar tab closes.
  useEffect(() => {
    const onAbort = () => {
      store.onSidebarTabClosed(tabId)
    }
    if (tabSignal.aborted) {
      onAbort()
      return
    }
    tabSignal.addEventListener('abort', onAbort, { once: true })
    return () => {
      tabSignal.removeEventListener('abort', onAbort)
    }
  }, [tabId, tabSignal, store])

  const streaming = state.turns.some((turn) => turn.status === 'streaming')
  const hasContent = state.turns.length > 0 || state.pendingQuotes.length > 0 || Boolean(state.questionDraft)

  const headerLabel =
    state.turns.length > 0
      ? state.turns[0]!.question.replace(/\s+/g, ' ').slice(0, 32)
      : state.pendingQuotes.length > 0
        ? state.pendingQuotes[0]!.text.replace(/\s+/g, ' ').slice(0, 32)
        : t('brand.subtitle')

  return (
    <div className="dsh-btw-sidebar" data-dsh-btw-root="sidebar" data-btw-sidebar-tab={tabId}>
      <div className="dsh-btw-sidebar-toolbar">
        <div className="dsh-btw-card-title-group">
          <span className="dsh-btw-badge">
            {streaming ? <span className="dsh-btw-live-dot" /> : <SparkleIcon size={11} />}
            <span>{t('brand.short')}</span>
          </span>
          <span className="dsh-btw-card-subtitle" title={headerLabel}>
            {headerLabel}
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

          <button
            type="button"
            className="dsh-btw-icon-btn"
            title={t('action.popOut')}
            aria-label={t('action.popOut')}
            onClick={() => {
              store.popOutToFloating(() => tabActions.close())
            }}
          >
            <PopOutIcon size={14} />
            <span>{t('action.popOut')}</span>
          </button>
        </div>
      </div>

      <BtwThreadView store={store} autoFocus={false} t={t} />
    </div>
  )
}
