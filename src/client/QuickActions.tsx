import { useSyncExternalStore } from 'react'
import type { BtwPresetId } from '../protocol.ts'
import type { TranslateFn } from './locales.ts'
import type { ChatSelection } from './selection.ts'
import type { BtwSessionStore } from './store.ts'

interface QuickActionsProps {
  readonly store: BtwSessionStore
  readonly t: TranslateFn
  /** Present in the selection toolbar, absent when acting on already queued excerpts. */
  readonly selection?: ChatSelection
  readonly onSubmit?: () => void
}

export function QuickActions({ store, t, selection, onSubmit }: QuickActionsProps) {
  const { pendingQuotes, turns, scope } = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const preview = selection && store.previewQuote(selection)
  const count = preview?.count ?? pendingQuotes.length
  // Never send older excerpts when the selection that triggered the action would be dropped.
  if (!count || preview?.status === 'limit') return null

  const busy = turns.some((turn) => turn.status === 'streaming')
  const presets: readonly BtwPresetId[] = count === 1
    ? ['explain', 'example', 'deep-dive']
    : ['compare', 'connect']

  return (
    <div className="dsh-btw-quick" role="group" aria-label={t('quick.title')}>
      {presets.map((preset) => {
        const question = t(`question.${preset}`)
        return (
          <button
            key={preset}
            type="button"
            disabled={busy}
            title={busy ? t('quick.busy') : `${t('quick.title')} · ${t(`scope.${scope}`)}\n${question}`}
            onClick={() => {
              if (selection && store.addQuoteToBtw(selection, selection.rect).status === 'limit') return
              store.submitQuestion(question, preset)
              onSubmit?.()
            }}
          >
            {t(`quick.${preset}`)}
          </button>
        )
      })}
    </div>
  )
}
