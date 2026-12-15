/**
 * Shared wire protocol between the Host Cordis plugin and the Web UI client.
 * Zero Node-only or DOM-only imports so both bundles share one contract.
 */

export const PLUGIN_NAME = 'dsh-aside'
export const BTW_STREAM_PATH = '/api/dsh-aside/stream'
export const BTW_SIDEBAR_TAB_ID = 'dsh-aside'
export const BTW_SIDEBAR_TAB_KIND = 'btw'

export type BtwPresetId = 'explain' | 'example' | 'deep-dive' | 'compare' | 'connect'

export interface BtwSelectionPayload {
  /** Exact text highlighted by the user in the chat transcript. */
  readonly text: string
  /** Optional surrounding paragraph/block text for disambiguation. */
  readonly context?: string
  /** Optional preset action that triggered this question. */
  readonly preset?: BtwPresetId
}

export interface BtwHistoryTurn {
  readonly role: 'user' | 'assistant'
  readonly text: string
  /** Optional excerpts newly attached to this specific historical user turn. */
  readonly quotes?: readonly string[]
}

export type BtwScope = 'conversation' | 'selection'

export interface BtwStreamRequest {
  readonly scope?: BtwScope
  readonly sessionId: string
  readonly question: string
  /** Single highlighted excerpt (kept for backwards compatibility). */
  readonly selection?: BtwSelectionPayload
  /** One or more highlighted excerpts stacked by the user (takes precedence over `selection`). */
  readonly selections?: readonly BtwSelectionPayload[]
  /** Optional preset intent for the current question. */
  readonly preset?: BtwPresetId
  /** Prior turns within this isolated BTW side-thread (multi-turn follow-up). */
  readonly history?: readonly BtwHistoryTurn[]
}

export interface BtwUsage {
  readonly inputTokens: number
  readonly outputTokens: number
  readonly totalTokens?: number
  readonly reasoningTokens?: number
  readonly cacheReadTokens?: number
}

export type BtwStreamEvent =
  | { readonly type: 'meta'; readonly provider: string; readonly model: string }
  | { readonly type: 'reasoning-delta'; readonly text: string }
  | { readonly type: 'text-delta'; readonly text: string }
  | { readonly type: 'usage'; readonly usage: BtwUsage }
  | { readonly type: 'done'; readonly finishKind: string }
  | { readonly type: 'error'; readonly code: string; readonly message: string }

const MAX_QUESTION_CHARS = 12_000
const MAX_SELECTION_CHARS = 8_000
const MAX_CONTEXT_SNIPPET_CHARS = 8_000
export const MAX_SELECTIONS = 8
const MAX_HISTORY_TURNS = 40
const MAX_HISTORY_TURN_CHARS = 16_000
const MAX_HISTORY_QUOTES = 8

const VALID_PRESETS = new Set<string>(['explain', 'example', 'deep-dive', 'compare', 'connect'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parsePreset(value: unknown): BtwPresetId | undefined {
  return typeof value === 'string' && VALID_PRESETS.has(value) ? (value as BtwPresetId) : undefined
}

function parseSelectionItem(
  raw: unknown,
  fieldLabel: string,
): { readonly ok: true; readonly value: BtwSelectionPayload } | { readonly ok: false; readonly message: string } {
  if (!isRecord(raw)) {
    return { ok: false, message: `${fieldLabel} must be an object.` }
  }
  const selText = typeof raw['text'] === 'string' ? raw['text'].trim() : ''
  if (selText.length === 0) {
    return { ok: false, message: `${fieldLabel}.text must be a non-empty string.` }
  }
  const selContextRaw =
    typeof raw['context'] === 'string' ? raw['context'].trim() : undefined
  const preset = parsePreset(raw['preset'])

  return {
    ok: true,
    value: {
      text: selText.slice(0, MAX_SELECTION_CHARS),
      ...(selContextRaw && selContextRaw.length > 0
        ? { context: selContextRaw.slice(0, MAX_CONTEXT_SNIPPET_CHARS) }
        : {}),
      ...(preset !== undefined ? { preset } : {}),
    },
  }
}

/**
 * Return the normalized ordered list of highlighted excerpts from a request
 * (merging legacy single `selection` and multi `selections`).
 */
export function resolveRequestSelections(
  request: Pick<BtwStreamRequest, 'selection' | 'selections'>,
): readonly BtwSelectionPayload[] {
  if (request.selections && request.selections.length > 0) {
    return request.selections
  }
  if (request.selection) {
    return [request.selection]
  }
  return []
}

export type ParseBtwRequestResult =
  | { readonly ok: true; readonly value: BtwStreamRequest }
  | { readonly ok: false; readonly message: string }

/**
 * Validate and normalize an untrusted JSON request payload for `/api/dsh-aside/stream`.
 */
export function parseBtwStreamRequest(raw: unknown): ParseBtwRequestResult {
  if (!isRecord(raw)) {
    return { ok: false, message: 'Request body must be a JSON object.' }
  }

  const sessionId = typeof raw['sessionId'] === 'string' ? raw['sessionId'].trim() : ''
  if (sessionId.length === 0 || sessionId.length > 256) {
    return { ok: false, message: 'sessionId must be a non-empty string.' }
  }

  const question = typeof raw['question'] === 'string' ? raw['question'].trim() : ''
  if (question.length === 0) {
    return { ok: false, message: 'question must be a non-empty string.' }
  }
  if (question.length > MAX_QUESTION_CHARS) {
    return { ok: false, message: `question exceeds maximum length (${MAX_QUESTION_CHARS}).` }
  }

  const scope = raw['scope']
  if (scope !== undefined && scope !== 'conversation' && scope !== 'selection') {
    return { ok: false, message: 'Unsupported context scope.' }
  }
  let selection: BtwSelectionPayload | undefined
  if (raw['selection'] !== undefined) {
    const parsed = parseSelectionItem(raw['selection'], 'selection')
    if (!parsed.ok) return parsed
    selection = parsed.value
  }

  let selections: BtwSelectionPayload[] | undefined
  if (raw['selections'] !== undefined) {
    if (!Array.isArray(raw['selections'])) {
      return { ok: false, message: 'selections must be an array when provided.' }
    }
    selections = []
    for (const item of raw['selections'].slice(0, MAX_SELECTIONS)) {
      const parsed = parseSelectionItem(item, 'selections[]')
      if (!parsed.ok) return parsed
      selections.push(parsed.value)
    }
  }

  const topPreset = parsePreset(raw['preset']) ?? selection?.preset ?? selections?.[0]?.preset

  let history: BtwHistoryTurn[] | undefined
  if (raw['history'] !== undefined) {
    if (!Array.isArray(raw['history'])) {
      return { ok: false, message: 'history must be an array when provided.' }
    }
    const trimmed = raw['history'].slice(-MAX_HISTORY_TURNS)
    history = []
    for (const item of trimmed) {
      if (!isRecord(item)) {
        return { ok: false, message: 'Each history entry must be an object.' }
      }
      const role = item['role']
      const text = typeof item['text'] === 'string' ? item['text'] : ''
      if (role !== 'user' && role !== 'assistant') {
        return { ok: false, message: 'history entry role must be "user" or "assistant".' }
      }
      if (text.trim().length === 0) continue

      let quotes: string[] | undefined
      if (Array.isArray(item['quotes'])) {
        quotes = item['quotes']
          .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
          .slice(0, MAX_HISTORY_QUOTES)
          .map((q) => q.trim().slice(0, MAX_SELECTION_CHARS))
      }

      history.push({
        role,
        text: text.slice(0, MAX_HISTORY_TURN_CHARS),
        ...(quotes && quotes.length > 0 ? { quotes } : {}),
      })
    }
  }

  if (scope === 'selection' && !selection && !selections?.length && !history?.length) {
    return { ok: false, message: 'Select an excerpt before asking.' }
  }
  return {
    ok: true,
    value: {
      ...(scope ? { scope } : {}),
      sessionId,
      question,
      ...(selection !== undefined ? { selection } : {}),
      ...(selections !== undefined && selections.length > 0 ? { selections } : {}),
      ...(topPreset !== undefined ? { preset: topPreset } : {}),
      ...(history !== undefined && history.length > 0 ? { history } : {}),
    },
  }
}

/** Encode one stream event as a single SSE frame (`data: ...\n\n`). */
export function encodeSseEvent(event: BtwStreamEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`
}
