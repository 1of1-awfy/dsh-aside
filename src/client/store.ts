/**
 * Single BTW conversation reactive state store per session.
 *
 * Guarantees:
 * 1. At most ONE BTW conversation exists per session.
 * 2. Floating card and Right Sidebar tab are strictly mutually exclusive (`mode: 'closed' | 'floating' | 'sidebar'`).
 * 3. Highlighting text offers two clean actions:
 *    - "追问" (`addQuoteToBtw`): stacks the excerpt into `pendingQuotes` for the sole BTW conversation and reveals it.
 *    - "引用" (`quoteToMainComposer`): formats and inserts the excerpt directly into the main composer.
 */

import {
  MAX_SELECTIONS,
  type BtwHistoryTurn,
  type BtwSelectionPayload,
  type BtwStreamEvent,
  type BtwUsage,
  type BtwScope,
} from '../protocol.ts'
import { compactView, readLayout, saveLayout, type Layout } from './layout.ts'
import type { AnchorRect, Point2D } from './selection.ts'
import { fetchBtwStream } from './stream-client.ts'
import type { QuoteSource } from './quote-source.ts'

export interface BtwQuote extends BtwQuoteInput {
  readonly id: string
}

export interface BtwQuoteInput {
  readonly text: string
  readonly context?: string
  /** Client-only. Selection payloads and follow-up history use explicit field lists. */
  readonly source?: QuoteSource
}

export type BtwTurnStatus = 'streaming' | 'done' | 'aborted' | 'error'

export interface BtwTurn {
  readonly id: string
  readonly question: string
  /** Excerpts attached specifically to this turn (0, 1, or multiple stacked highlights). */
  readonly quotes: readonly BtwQuote[]
  readonly reasoning: string
  readonly answer: string
  readonly status: BtwTurnStatus
  readonly error?: string
  readonly incomplete?: boolean
  readonly provider?: string
  readonly model?: string
  readonly usage?: BtwUsage
  readonly expandedReasoning: boolean
}

export type BtwSurfaceMode = 'closed' | 'floating' | 'sidebar'

export interface BtwSessionState {
  readonly scope: BtwScope
  readonly mode: BtwSurfaceMode
  readonly turns: readonly BtwTurn[]
  readonly pendingQuotes: readonly BtwQuote[]
  readonly anchor: AnchorRect | null
  readonly layout: Layout
  readonly questionDraft: string
  readonly toast: { readonly id: number; readonly message: string } | null
}

export interface MainComposerBridge {
  setDraft(text: string): void
  getDraft(): string
  focus?(): void
}

export interface BtwSessionStoreDeps {
  readonly sessionId: string
  readonly openSidebarTab?: () => void
  readonly closeSidebarTab?: (tabId: string) => void
  readonly canPinSidebar?: () => boolean
}

export type AddQuoteResult =
  | { readonly status: 'added'; readonly count: number }
  | { readonly status: 'duplicate'; readonly count: number }
  | { readonly status: 'limit'; readonly count: number }

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function toBtwQuote(input: BtwQuoteInput): BtwQuote {
  return {
    id: makeId('q'),
    text: input.text.trim(),
    ...(input.source ? { source: input.source } : {}),
    ...(input.context !== undefined ? { context: input.context } : {}),
  }
}

function buildFollowUpHistory(turns: readonly BtwTurn[]): BtwHistoryTurn[] {
  const history: BtwHistoryTurn[] = []
  for (const turn of turns) {
    if (turn.status !== 'done') continue
    if (turn.answer.trim().length === 0) continue
    history.push({
      role: 'user',
      text: turn.question,
      ...(turn.quotes.length > 0 ? { quotes: turn.quotes.map((q) => q.text) } : {}),
    })
    history.push({ role: 'assistant', text: turn.answer })
  }
  return history
}

function toSelectionPayloads(quotes: readonly BtwQuote[]): BtwSelectionPayload[] {
  return quotes.map((q) => ({
    text: q.text,
    ...(q.context !== undefined ? { context: q.context } : {}),
  }))
}

/** Format a highlighted excerpt as a clean Markdown blockquote for the main composer. */
export function formatMainQuoteInsertion(existingDraft: string, quoteText: string): string {
  const lines = quoteText
    .trim()
    .split(/\r?\n/)
    .map((line) => `> ${line}`)
    .join('\n')
  const trimmedDraft = existingDraft.trimEnd()
  if (trimmedDraft.length === 0) return `${lines}\n\n`
  return `${trimmedDraft}\n\n${lines}\n\n`
}

/** Format a BTW answer cleanly when inserting it into the main composer draft. */
export function formatDraftInsertion(
  existingDraft: string,
  answer: string,
  quoteTexts?: readonly string[] | string,
): string {
  const cleanedAnswer = answer.trim()
  const quotes =
    typeof quoteTexts === 'string'
      ? quoteTexts.trim().length > 0
        ? [quoteTexts.trim()]
        : []
      : (quoteTexts ?? []).map((q) => q.trim()).filter((q) => q.length > 0)

  let snippet = cleanedAnswer
  if (quotes.length === 1) {
    const one = quotes[0]!.replace(/\s+/g, ' ')
    snippet = `> ${one.slice(0, 120)}${one.length > 120 ? '…' : ''}\n\n${cleanedAnswer}`
  } else if (quotes.length > 1) {
    const quoteBlock = quotes
      .map((q, idx) => {
        const line = q.replace(/\s+/g, ' ')
        return `> [#${idx + 1}] ${line.slice(0, 100)}${line.length > 100 ? '…' : ''}`
      })
      .join('\n')
    snippet = `${quoteBlock}\n\n${cleanedAnswer}`
  }

  const trimmedDraft = existingDraft.trimEnd()
  if (trimmedDraft.length === 0) return snippet
  return `${trimmedDraft}\n\n${snippet}`
}

export class BtwSessionStore {
  readonly sessionId: string
  private readonly deps: BtwSessionStoreDeps
  private readonly listeners = new Set<() => void>()
  private activeController: AbortController | null = null
  private mountedSidebarTabId: string | null = null
  private composerBridge: MainComposerBridge | null = null
  private toastTimer: ReturnType<typeof setTimeout> | null = null
  private toastSeq = 0
  private disposed = false

  private state: BtwSessionState = {
    scope: 'conversation',
    mode: 'closed',
    turns: [],
    pendingQuotes: [],
    anchor: null,
    layout: readLayout(),
    questionDraft: '',
    toast: null,
  }

  constructor(deps: BtwSessionStoreDeps) {
    this.sessionId = deps.sessionId
    this.deps = deps
  }

  getSnapshot = (): BtwSessionState => this.state

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private commit(next: BtwSessionState): void {
    if (this.disposed) return
    this.state = next
    for (const listener of this.listeners) {
      listener()
    }
  }

  private updateTurn(turnId: string, updater: (turn: BtwTurn) => BtwTurn): void {
    let changed = false
    const turns = this.state.turns.map((turn) => {
      if (turn.id !== turnId) return turn
      changed = true
      return updater(turn)
    })
    if (changed) {
      this.commit({ ...this.state, turns })
    }
  }

  setComposerBridge(bridge: MainComposerBridge | null): void {
    this.composerBridge = bridge
  }

  canPinSidebar(): boolean {
    return this.deps.canPinSidebar?.() ?? false
  }

  showToast(message: string): void {
    if (this.toastTimer !== null) {
      clearTimeout(this.toastTimer)
      this.toastTimer = null
    }
    const id = ++this.toastSeq
    this.commit({ ...this.state, toast: { id, message } })
    this.toastTimer = setTimeout(() => {
      this.toastTimer = null
      if (this.state.toast?.id === id) {
        this.commit({ ...this.state, toast: null })
      }
    }, 2200)
  }

  // ── Window lifecycle (strict floating <-> sidebar mutual exclusion) ──

  private openingMode(): BtwSurfaceMode {
    const narrow = typeof window !== 'undefined' &&
      compactView({ width: window.innerWidth, height: window.innerHeight })
    return this.state.layout.sidebar && this.canPinSidebar() && !narrow ? 'sidebar' : 'floating'
  }

  setQuestionDraft(questionDraft: string): void {
    this.commit({ ...this.state, questionDraft })
  }

  setLayout(layout: Layout): void {
    saveLayout(layout)
    this.commit({ ...this.state, layout })
  }

  /** Open the sole BTW surface (reveals sidebar if already docked, otherwise opens floating). */
  open(anchor: AnchorRect | null = null): void {
    if (this.state.mode === 'sidebar') {
      this.deps.openSidebarTab?.()
      return
    }
    if (this.state.mode === 'floating') return
    const mode = this.openingMode()
    this.commit({ ...this.state, mode, anchor })
    if (mode === 'sidebar') this.deps.openSidebarTab?.()
  }

  /** Toggle the BTW surface from the header button or `⌘J` without a selection. */
  toggle(anchor: AnchorRect | null = null): void {
    if (this.state.mode === 'floating') {
      this.closeFloating()
      return
    }
    if (this.state.mode === 'sidebar') {
      if (this.mountedSidebarTabId !== null && this.deps.closeSidebarTab) {
        this.deps.closeSidebarTab(this.mountedSidebarTabId)
      }
      this.commit({ ...this.state, mode: 'closed' })
      return
    }
    this.open(anchor)
  }

  closeFloating(): void {
    if (this.state.mode !== 'floating') return
    this.commit({ ...this.state, mode: 'closed' })
  }

  setDragPosition(pos: Point2D): void {
    this.setLayout({ ...this.state.layout, position: pos })
  }

  /** Switch the sole BTW conversation from floating card into the single Right Sidebar tab. */
  pinToSidebar(): void {
    const layout = { ...this.state.layout, sidebar: true }
    saveLayout(layout)
    this.commit({ ...this.state, mode: 'sidebar', layout })
    this.deps.openSidebarTab?.()
  }

  /** Switch the sole BTW conversation from Right Sidebar back to floating card. */
  popOutToFloating(closeTab?: () => void): void {
    const tabId = this.mountedSidebarTabId
    this.mountedSidebarTabId = null
    const layout = { ...this.state.layout, sidebar: false }
    saveLayout(layout)
    this.commit({ ...this.state, mode: 'floating', anchor: null, layout })
    if (closeTab) {
      closeTab()
    } else if (tabId !== null) {
      this.deps.closeSidebarTab?.(tabId)
    }
  }

  /** Called when the single native Right Sidebar BTW tab mounts. */
  onSidebarTabMounted(tabId: string): void {
    this.mountedSidebarTabId = tabId
    if (this.state.mode !== 'sidebar') {
      // Strictly close any floating card so floating and sidebar never coexist.
      this.commit({ ...this.state, mode: 'sidebar' })
    }
  }

  /** Called when the native Right Sidebar BTW tab is closed (`tab.signal` aborts). */
  onSidebarTabClosed(tabId: string): void {
    if (this.mountedSidebarTabId !== tabId) return
    this.mountedSidebarTabId = null
    if (this.state.mode === 'sidebar') {
      this.commit({ ...this.state, mode: 'closed' })
    }
  }

  // ── Selection actions ("追问" -> BTW, "引用" -> Main Composer) ───────

  /**
   * Action 1 ("追问"): Add highlighted text to the sole BTW conversation's pending quotes
   * and reveal/focus whichever BTW surface is active (sidebar if docked, else floating).
   */
  addQuoteToBtw(quote: BtwQuoteInput, anchor: AnchorRect | null = null): AddQuoteResult {
    const normalized = quote.text.trim()
    const targetMode = this.state.mode === 'closed' ? this.openingMode() : this.state.mode

    const reveal = (nextPending: readonly BtwQuote[]) => {
      this.commit({
        ...this.state,
        mode: targetMode,
        // Repeated / overflow selections also return focus to the composer.
        pendingQuotes: [...nextPending],
        ...(this.state.mode === 'closed' || !this.state.anchor ? { anchor } : {}),
      })
      if (targetMode === 'sidebar') {
        this.deps.openSidebarTab?.()
      }
    }

    if (this.state.pendingQuotes.some((q) => q.text === normalized)) {
      reveal(this.state.pendingQuotes)
      return { status: 'duplicate', count: this.state.pendingQuotes.length }
    }

    if (this.state.pendingQuotes.length >= MAX_SELECTIONS) {
      reveal(this.state.pendingQuotes)
      return { status: 'limit', count: this.state.pendingQuotes.length }
    }

    const nextPending = [...this.state.pendingQuotes, toBtwQuote(quote)]
    reveal(nextPending)
    return { status: 'added', count: nextPending.length }
  }

  /**
   * Action 2 ("引用"): Quote highlighted text directly into the main composer (does NOT open BTW).
   */
  quoteToMainComposer(quoteText: string, toastMessage: string): boolean {
    if (!this.composerBridge) return false
    const next = formatMainQuoteInsertion(this.composerBridge.getDraft(), quoteText)
    this.composerBridge.setDraft(next)
    this.composerBridge.focus?.()
    this.showToast(toastMessage)
    return true
  }

  removePendingQuote(quoteId: string): void {
    const next = this.state.pendingQuotes.filter((q) => q.id !== quoteId)
    if (next.length === this.state.pendingQuotes.length) return
    this.commit({ ...this.state, pendingQuotes: next })
  }

  clearPendingQuotes(): void {
    if (this.state.pendingQuotes.length === 0) return
    this.commit({ ...this.state, pendingQuotes: [] })
  }

  // ── BTW conversation turns & streaming ───────────────────────────────

  /** Clear/reset the sole BTW conversation while keeping the current window open. */
  resetConversation(): void {
    this.stop()
    this.commit({
      ...this.state,
      turns: [],
      questionDraft: '',
      pendingQuotes: [],
    })
  }

  setScope(scope: BtwScope): void {
    if (scope === this.state.scope) return
    this.stop()
    this.commit({ ...this.state, scope, turns: [], toast: null })
  }

  needsSelection(): boolean {
    return this.state.scope === 'selection' && !this.state.pendingQuotes.length &&
      !this.state.turns.some(turn => turn.status === 'done')
  }

  submitQuestion(question: string): void {
    const trimmed = question.trim()
    if (!trimmed || this.needsSelection() || this.disposed) return

    this.stop()
    const priorHistory = buildFollowUpHistory(this.state.turns)
    const turnQuotes = this.state.pendingQuotes

    const newTurn: BtwTurn = {
      id: makeId('turn'),
      question: trimmed,
      quotes: turnQuotes,
      reasoning: '',
      answer: '',
      status: 'streaming',
      expandedReasoning: false,
    }

    this.commit({
      ...this.state,
      pendingQuotes: [],
      questionDraft: '',
      turns: [...this.state.turns, newTurn],
    })

    this.runStream(newTurn.id, trimmed, turnQuotes, priorHistory)
  }

  retryTurn(turnId: string): void {
    const idx = this.state.turns.findIndex((t) => t.id === turnId)
    if (idx === -1) return
    const target = this.state.turns[idx]!

    this.stop()
    const priorHistory = buildFollowUpHistory(this.state.turns.slice(0, idx))

    this.updateTurn(turnId, (turn) => ({
      ...turn,
      reasoning: '',
      answer: '',
      status: 'streaming',
      error: undefined,
      incomplete: false,
      usage: undefined,
    }))

    this.runStream(turnId, target.question, target.quotes, priorHistory)
  }

  private runStream(
    turnId: string,
    question: string,
    quotes: readonly BtwQuote[],
    history: readonly BtwHistoryTurn[],
  ): void {
    const controller = new AbortController()
    this.activeController = controller

    const scope = this.state.scope
    const selections = scope === 'selection'
      ? quotes.map(({ text }) => ({ text }))
      : toSelectionPayloads(quotes)

    let settled = false
    const handleEvent = (event: BtwStreamEvent) => {
      if (settled || this.disposed || this.activeController !== controller) return
      settled = event.type === 'done' || event.type === 'error'
      switch (event.type) {
        case 'meta':
          this.updateTurn(turnId, (turn) => ({
            ...turn,
            provider: event.provider,
            model: event.model,
          }))
          break
        case 'reasoning-delta':
          this.updateTurn(turnId, (turn) => ({
            ...turn,
            reasoning: turn.reasoning + event.text,
          }))
          break
        case 'text-delta':
          this.updateTurn(turnId, (turn) => ({
            ...turn,
            answer: turn.answer + event.text,
          }))
          break
        case 'usage':
          this.updateTurn(turnId, (turn) => ({
            ...turn,
            usage: event.usage,
          }))
          break
        case 'done':
          this.updateTurn(turnId, (turn) =>
            turn.answer.trim() && event.finishKind === 'stop'
              ? { ...turn, status: 'done' }
              : { ...turn, status: 'error', incomplete: true, error: 'Incomplete answer' },
          )
          break
        case 'error':
          this.updateTurn(turnId, (turn) => ({
            ...turn,
            status: event.code === 'ABORTED' ? 'aborted' : 'error',
            incomplete: event.code === 'INCOMPLETE',
            error: event.code === 'ABORTED' ? undefined : event.message,
          }))
          break
      }
    }

    fetchBtwStream(
      {
        sessionId: this.sessionId,
        scope,
        question,
        ...(selections.length === 1 ? { selection: selections[0] } : {}),
        ...(selections.length > 0 ? { selections } : {}),
        ...(history.length > 0 ? { history } : {}),
      },
      handleEvent,
      controller.signal,
    )
      .then(() => {
        if (this.activeController === controller) {
          this.activeController = null
          this.updateTurn(turnId, (turn) =>
            turn.status === 'streaming'
              ? { ...turn, status: 'error', incomplete: true, error: 'Incomplete stream' }
              : turn,
          )
        }
      })
      .catch((error: unknown) => {
        if (this.disposed || this.activeController !== controller) return
        this.activeController = null
        if (settled) return
        const message = error instanceof Error ? error.message : String(error)
        this.updateTurn(turnId, (turn) => ({
          ...turn,
          status: 'error',
          error: message,
        }))
      })
  }

  stop(): void {
    const controller = this.activeController
    if (controller) {
      this.activeController = null
      controller.abort()
    }
    const hasStreaming = this.state.turns.some((t) => t.status === 'streaming')
    if (!hasStreaming) return
    this.commit({
      ...this.state,
      turns: this.state.turns.map((turn) =>
        turn.status === 'streaming' ? { ...turn, status: 'aborted' } : turn,
      ),
    })
  }

  toggleReasoning(turnId: string): void {
    this.updateTurn(turnId, (turn) => ({
      ...turn,
      expandedReasoning: !turn.expandedReasoning,
    }))
  }

  insertToMainComposer(
    answer: string,
    quoteTexts: readonly string[] | string | undefined,
    toastMessage: string,
  ): boolean {
    if (!this.composerBridge) return false
    const next = formatDraftInsertion(this.composerBridge.getDraft(), answer, quoteTexts)
    this.composerBridge.setDraft(next)
    this.composerBridge.focus?.()
    this.showToast(toastMessage)
    return true
  }

  dispose(): void {
    this.disposed = true
    if (this.activeController) {
      this.activeController.abort()
      this.activeController = null
    }
    if (this.toastTimer !== null) {
      clearTimeout(this.toastTimer)
      this.toastTimer = null
    }
    this.listeners.clear()
  }
}
