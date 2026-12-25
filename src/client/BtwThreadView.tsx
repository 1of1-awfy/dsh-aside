/**
 * Shared single-conversation BTW thread body, queued excerpts bar, and composer.
 * Rendered identically inside both the Floating Card and the Right Sidebar tab
 * (which are strictly mutually exclusive).
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from 'react'
import { MarkdownText, writeClipboard } from '@deepseek-ai/dsh-client-ui-primitives'
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  InsertDraftIcon,
  RetryIcon,
  SendIcon,
  StopIcon,
  ThinkIcon,
} from './icons.tsx'
import { revealSource, type QuoteSource } from './quote-source.ts'
import type { TranslateFn } from './locales.ts'
import type { BtwSessionStore, BtwTurn } from './store.ts'

export interface BtwThreadViewProps {
  readonly store: BtwSessionStore
  readonly autoFocus?: boolean
  readonly t: TranslateFn
  readonly onEscapeEmpty?: () => void
}

function formatTokens(turn: BtwTurn): string | null {
  if (!turn.usage) return null
  const total =
    turn.usage.totalTokens ??
    turn.usage.inputTokens + turn.usage.outputTokens + (turn.usage.cacheReadTokens ?? 0)
  return `${total} tok`
}

export function BtwThreadView({
  store,
  autoFocus = false,
  t,
  onEscapeEmpty,
}: BtwThreadViewProps) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const input = state.questionDraft
  const [expandedQuotes, setExpandedQuotes] = useState<Readonly<Record<string, boolean>>>({})
  const [copiedTurnId, setCopiedTurnId] = useState<string | null>(null)
  const [insertedTurnId, setInsertedTurnId] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const stickToBottomRef = useRef(true)

  const { turns, pendingQuotes } = state
  const isStreaming = turns.some((turn) => turn.status === 'streaming')
  const lastTurn = turns[turns.length - 1]

  const markdownLabels = useMemo(
    () => ({
      code: {
        copyLabel: t('code.copy'),
        copiedLabel: t('code.copied'),
      },
      footnotes: 'Footnotes',
    }),
    [t],
  )

  // Focus composer on mount when requested, or whenever a new highlight is queued via "追问".
  useEffect(() => {
    if (!autoFocus && !pendingQuotes.length) return
    const el = textareaRef.current
    if (!el) return
    const raf = requestAnimationFrame(() => {
      el.focus()
    })
    return () => cancelAnimationFrame(raf)
  }, [autoFocus, pendingQuotes])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(120, Math.max(36, el.scrollHeight))}px`
  }, [input])

  useEffect(() => {
    const el = scrollRef.current
    if (!el || !stickToBottomRef.current) return
    el.scrollTop = el.scrollHeight
  }, [turns.length, lastTurn?.answer, lastTurn?.reasoning, lastTurn?.status])

  const handleScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    stickToBottomRef.current = distanceFromBottom < 48
  }, [])

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed || isStreaming || store.needsSelection()) return
    stickToBottomRef.current = true
    store.submitQuestion(trimmed)
  }, [input, isStreaming, store])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSubmit()
        return
      }
      if (e.key === 'Escape' && input.length === 0 && onEscapeEmpty) {
        e.preventDefault()
        onEscapeEmpty()
      }
    },
    [handleSubmit, input.length, onEscapeEmpty],
  )

  const handleCopy = useCallback(
    (turn: BtwTurn) => {
      void writeClipboard(turn.answer).then((ok) => {
        if (!ok) return
        setCopiedTurnId(turn.id)
        store.showToast(t('action.copied'))
        setTimeout(() => {
          setCopiedTurnId((curr) => (curr === turn.id ? null : curr))
        }, 1600)
      })
    },
    [store, t],
  )

  const handleInsertDraft = useCallback(
    (turn: BtwTurn) => {
      const relevantQuotes = turn.quotes.map((q) => q.text)
      const ok = store.insertToMainComposer(
        turn.answer,
        relevantQuotes,
        t('action.insertedDraft'),
      )
      if (!ok) return
      setInsertedTurnId(turn.id)
      setTimeout(() => {
        setInsertedTurnId((curr) => (curr === turn.id ? null : curr))
      }, 1800)
    },
    [store, t],
  )

  const toggleQuoteExpand = (id: string) => {
    setExpandedQuotes((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const clearSource = useRef<(() => void) | null>(null)
  const empty = !pendingQuotes.length && !turns.length
  useEffect(() => () => {
    clearSource.current?.()
    clearSource.current = null
  }, [store, state.scope, empty])

  function quoteNumber(source: QuoteSource | undefined, index: number) {
    const label = `${t('quote.locate')} #${index + 1}`
    return (
      <button
        type="button"
        className="dsh-btw-quote-index"
        title={label}
        aria-label={label}
        onClick={(event) => {
          clearSource.current?.()
          const card = event.currentTarget.closest('.dsh-btw-card')?.getBoundingClientRect()
          clearSource.current = source ? revealSource(source, store.sessionId, card) : null
          if (!clearSource.current) store.showToast(t('quote.unavailable'))
        }}
      >
        #{index + 1}
      </button>
    )
  }

  return (
    <div className="dsh-btw-thread-shell">
      <div ref={scrollRef} className="dsh-btw-scroll" onScroll={handleScroll}>
        {turns.length === 0 ? (
          <div className="dsh-btw-empty">
            <div>{t('status.empty')}</div>
            <div className="dsh-btw-empty-hint">{t('status.emptyHint')}</div>
          </div>
        ) : (
          turns.map((turn) => {
            const hasReasoning = turn.reasoning.trim().length > 0
            const hasAnswer = turn.answer.trim().length > 0
            const tokensLabel = formatTokens(turn)
            const settled = turn.status === 'done' || turn.status === 'aborted'

            return (
              <div key={turn.id} className="dsh-btw-turn">
                {turn.quotes.length > 0 && (
                  <div className="dsh-btw-turn-quotes">
                    {turn.quotes.map((q, qIdx) => {
                      const isLong = q.text.length > 110 || q.text.split('\n').length > 2
                      const expanded = Boolean(expandedQuotes[q.id])
                      return (
                        <div key={q.id} className="dsh-btw-turn-quote-card" title={q.text}>
                          {quoteNumber(q.source, qIdx)}
                          <div className="dsh-btw-quotes-item-body">
                            <p
                              className={`dsh-btw-quote-text${!expanded && isLong ? ' dsh-btw-quote-text--clamped' : ''}`}
                            >
                              {q.text}
                            </p>
                            {isLong && (
                              <button
                                type="button"
                                className="dsh-btw-quote-toggle"
                                onClick={() => toggleQuoteExpand(q.id)}
                              >
                                {expanded ? t('action.collapseQuote') : t('action.expandQuote')}
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                <div className="dsh-btw-turn-q">{turn.question}</div>

                {hasReasoning && (
                  <div className="dsh-btw-thinking">
                    <button
                      type="button"
                      className="dsh-btw-thinking-toggle"
                      aria-expanded={turn.expandedReasoning}
                      onClick={() => store.toggleReasoning(turn.id)}
                    >
                      <ThinkIcon size={13} />
                      <span>
                        {turn.status === 'streaming' && !hasAnswer
                          ? t('thinking.streaming')
                          : t('thinking.done')}
                      </span>
                      {turn.expandedReasoning ? (
                        <ChevronDownIcon size={12} />
                      ) : (
                        <ChevronRightIcon size={12} />
                      )}
                    </button>
                    {turn.expandedReasoning && (
                      <div className="dsh-btw-thinking-body">{turn.reasoning}</div>
                    )}
                  </div>
                )}

                {hasAnswer && (
                  <div className="dsh-btw-turn-a">
                    <MarkdownText
                      text={turn.answer}
                      streaming={turn.status === 'streaming'}
                      labels={markdownLabels}
                    />
                  </div>
                )}

                {turn.status === 'streaming' && !hasAnswer && !hasReasoning && (
                  <div className="dsh-btw-streaming-row">
                    <span className="dsh-btw-live-dot" />
                    <span>{t('status.streaming')}</span>
                  </div>
                )}

                {turn.status === 'error' && (
                  <div className="dsh-btw-error" role="alert">
                    <span>{turn.incomplete ? t('status.incomplete') : turn.error || 'Request failed'}</span>
                    <button
                      type="button"
                      className="dsh-btw-action-pill"
                      onClick={() => store.retryTurn(turn.id)}
                    >
                      <RetryIcon size={12} />
                      <span>{t('action.retry')}</span>
                    </button>
                  </div>
                )}

                {settled && (hasAnswer || turn.status === 'aborted') && (
                  <div className="dsh-btw-turn-footer">
                    <div className="dsh-btw-turn-actions">
                      {hasAnswer && (
                        <>
                          <button
                            type="button"
                            className="dsh-btw-action-pill dsh-btw-action-pill--primary"
                            onClick={() => handleInsertDraft(turn)}
                          >
                            {insertedTurnId === turn.id ? (
                              <CheckIcon size={12} />
                            ) : (
                              <InsertDraftIcon size={12} />
                            )}
                            <span>
                              {insertedTurnId === turn.id
                                ? t('action.insertedDraft')
                                : t('action.insertDraft')}
                            </span>
                          </button>
                          <button
                            type="button"
                            className="dsh-btw-action-pill"
                            onClick={() => handleCopy(turn)}
                          >
                            {copiedTurnId === turn.id ? (
                              <CheckIcon size={12} />
                            ) : (
                              <CopyIcon size={12} />
                            )}
                            <span>
                              {copiedTurnId === turn.id ? t('action.copied') : t('action.copy')}
                            </span>
                          </button>
                        </>
                      )}
                      {turn.status === 'aborted' && (
                        <button
                          type="button"
                          className="dsh-btw-action-pill"
                          onClick={() => store.retryTurn(turn.id)}
                        >
                          <RetryIcon size={12} />
                          <span>{t('action.retry')}</span>
                        </button>
                      )}
                    </div>
                    <span className="dsh-btw-usage">
                      {turn.status === 'aborted'
                        ? t('status.aborted')
                        : [turn.model, tokensLabel].filter(Boolean).join(' / ')}
                    </span>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {pendingQuotes.length > 0 && (
        <div className="dsh-btw-pending-bar">
          <div className="dsh-btw-quotes-header">
            <span>
              {t('quote.pendingLabel')}
              {pendingQuotes.length > 1 ? ` (${pendingQuotes.length})` : ''}
            </span>
            {pendingQuotes.length > 1 && (
              <button
                type="button"
                className="dsh-btw-quote-toggle"
                onClick={() => store.clearPendingQuotes()}
              >
                {t('quote.clearAll')}
              </button>
            )}
          </div>
          <div className="dsh-btw-pending-list">
            {pendingQuotes.map((q, idx) => {
              const isLong = q.text.length > 110 || q.text.split('\n').length > 2
              const expanded = Boolean(expandedQuotes[q.id])
              return (
                <div key={q.id} className="dsh-btw-quotes-item" title={q.text}>
                  {quoteNumber(q.source, idx)}
                  <div className="dsh-btw-quotes-item-body">
                    <p
                      className={`dsh-btw-quote-text${!expanded && isLong ? ' dsh-btw-quote-text--clamped' : ''}`}
                    >
                      {q.text}
                    </p>
                    {isLong && (
                      <button
                        type="button"
                        className="dsh-btw-quote-toggle"
                        onClick={() => toggleQuoteExpand(q.id)}
                      >
                        {expanded ? t('action.collapseQuote') : t('action.expandQuote')}
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    className="dsh-btw-quote-remove"
                    title={t('quote.remove')}
                    aria-label={t('quote.remove')}
                    onClick={() => store.removePendingQuote(q.id)}
                  >
                    <CloseIcon size={11} />
                  </button>
                </div>
              )
            })}
          </div>
          <div className="dsh-btw-quote-hint">{t('quote.stackHint')}</div>
        </div>
      )}

      <div className="dsh-btw-scope">
        <span>{t('scope.title')}</span>
        <div role="group" aria-label={t('scope.title')}>
          {(['conversation', 'selection'] as const).map(scope => (
            <button type="button" key={scope} aria-pressed={scope === state.scope}
              onClick={() => {
                if (scope === state.scope) return
                if (!turns.length || window.confirm(t('scope.confirm'))) store.setScope(scope)
              }}>
              {scope === 'selection' ? t('scope.selection') : t('scope.conversation')}
            </button>
          ))}
        </div>
        {state.scope === 'selection' && <small role="status">
          {store.needsSelection() ? t('scope.required') : t('scope.hint')}
        </small>}
      </div>
      <div className="dsh-btw-composer">
        <textarea
          ref={textareaRef}
          aria-label={t('composer.placeholder')}
          className="dsh-btw-textarea"
          rows={1}
          value={input}
          placeholder={
            pendingQuotes.length > 1
              ? t('composer.multiPlaceholder')
              : turns.length > 0
                ? t('composer.followUpPlaceholder')
                : t('composer.placeholder')
          }
          onChange={(e) => store.setQuestionDraft(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        {isStreaming ? (
          <button
            type="button"
            className="dsh-btw-submit-btn dsh-btw-submit-btn--stop"
            aria-label={t('composer.stop')}
            title={t('composer.stop')}
            onClick={() => store.stop()}
          >
            <StopIcon size={14} />
          </button>
        ) : (
          <button
            type="button"
            className="dsh-btw-submit-btn"
            aria-label={t('composer.send')}
            title={t('composer.send')}
            disabled={input.trim().length === 0 || store.needsSelection()}
            onClick={handleSubmit}
          >
            <SendIcon size={15} />
          </button>
        )}
      </div>
    </div>
  )
}
