/**
 * Isolated BTW (By-The-Way) execution engine.
 *
 * Reads the active session's conversation history in read-only mode, resolves
 * the active model route without requiring extra user configuration, and
 * streams a tool-free side answer via `ctx.llm.stream()` without ever mutating
 * the main session log or blocking an in-flight main agent turn.
 */

import type { Context } from '@deepseek-ai/cordis'
import { brandString } from '@deepseek-ai/dsh-brand'
import {
  createAssistantMessage,
  createUserMessage,
  type ContentBlock,
  type Message,
  type TokenUsage,
} from '@deepseek-ai/dsh-llm'
import { Session, type SessionId } from '@deepseek-ai/dsh-session'
import { SessionPersistenceNotFoundError } from '@deepseek-ai/dsh-session-persistence'
import type {} from '@deepseek-ai/dsh-agent-default-model'
import {
  resolveRequestSelections,
  type BtwPresetId,
  type BtwSelectionPayload,
  type BtwStreamEvent,
  type BtwStreamRequest,
  type BtwUsage,
} from './protocol.ts'

export interface BtwEngineConfig {
  /** Optional explicit provider override (must be paired with `model`). */
  readonly provider?: string
  /** Optional explicit model override (must be paired with `provider`). */
  readonly model?: string
  /** Character ceiling for the flattened main-session transcript context. */
  readonly maxContextChars: number
  /** Maximum output tokens for each BTW answer. */
  readonly maxOutputTokens: number
}

export interface SessionSnapshot {
  readonly messages: readonly Message[]
  readonly cwd?: string
  readonly route?: { readonly provider: string; readonly model: string }
}

export interface ResolvedBtwRoute {
  readonly provider: string
  readonly model: string
}

const MAX_TOOL_ARGS_CHARS = 240
const MAX_TOOL_RESULT_CHARS = 600

function truncateInline(text: string, limit: number): string {
  const normalized = text.trim()
  if (normalized.length <= limit) return normalized
  return `${normalized.slice(0, Math.max(0, limit - 1)).trimEnd()}…`
}

function summarizeContentBlocks(blocks: readonly ContentBlock[]): string {
  const parts: string[] = []
  for (const block of blocks) {
    switch (block.type) {
      case 'text': {
        const t = block.text.trim()
        if (t.length > 0) parts.push(t)
        break
      }
      case 'reasoning':
        // Omit internal chain-of-thought from background transcript to keep context crisp.
        break
      case 'image':
        parts.push('[Image attachment]')
        break
      case 'file':
        parts.push(`[File: ${block.attachment.name}]`)
        break
      case 'tool-call': {
        const args = truncateInline(block.arguments, MAX_TOOL_ARGS_CHARS)
        parts.push(`[Tool call: ${block.name}(${args})]`)
        break
      }
      case 'tool-addition':
      case 'tool-removal':
        // Skip internal tool catalog delta blocks in BTW transcripts.
        break
      default:
        break
    }
  }
  return parts.join('\n')
}

/**
 * Flatten the main session's derived messages into a safe, tool-free, tail-preserving
 * textual transcript. Flattening avoids invalid wire sequences when the main agent is
 * mid-turn (e.g. a pending tool-call without a matching tool-result) and guarantees the
 * side LLM call stays strictly read-only.
 */
export function formatSessionTranscript(
  messages: readonly Message[],
  maxChars: number,
): string {
  const entries: string[] = []

  for (const msg of messages) {
    if (msg.role === 'system' || msg.role === 'developer') continue
    const body = summarizeContentBlocks(msg.content)
    if (body.length === 0) continue

    if (msg.role === 'tool') {
      const label = msg.isError ? 'Tool error' : 'Tool result'
      entries.push(`${label}:\n${truncateInline(body, MAX_TOOL_RESULT_CHARS)}`)
    } else if (msg.role === 'user') {
      entries.push(`User:\n${body}`)
    } else if (msg.role === 'assistant') {
      entries.push(`Assistant:\n${body}`)
    }
  }

  if (entries.length === 0) return ''

  // Keep the most recent turns within budget (the user is almost always reading/selecting near the tail).
  const kept: string[] = []
  let used = 0
  let truncated = false

  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i]!
    const separator = kept.length > 0 ? 5 : 0 // "\n---\n"
    if (used + entry.length + separator <= maxChars) {
      kept.push(entry)
      used += entry.length + separator
    } else if (kept.length === 0) {
      // Single oversized latest entry: keep its tail so recent content survives.
      const tail = entry.slice(Math.max(0, entry.length - maxChars))
      kept.push(`…${tail}`)
      truncated = true
      break
    } else {
      truncated = true
      break
    }
  }

  kept.reverse()
  const prefix = truncated ? '[Earlier conversation turns omitted for brevity]\n---\n' : ''
  return `${prefix}${kept.join('\n---\n')}`
}

function presetGuidance(preset: BtwPresetId | undefined, selectionCount: number): string | undefined {
  switch (preset) {
    case 'explain':
      return selectionCount > 1
        ? 'Focus on explaining each of the highlighted excerpts clearly and concisely in the context of the main conversation. Avoid unnecessary preamble.'
        : 'Focus on explaining the selected excerpt clearly and concisely in the context of the main conversation. Avoid unnecessary preamble.'
    case 'example':
      return 'Provide a concrete, intuitive example (or short runnable snippet) illustrating the selected excerpt(s) in the context of the main conversation.'
    case 'deep-dive':
      return 'Provide a structured deep dive into the selected excerpt(s): underlying mechanism, design trade-offs, edge cases, and potential pitfalls.'
    case 'compare':
      return 'Compare and contrast the highlighted excerpts (#1, #2, …): key similarities, differences, potential contradictions, and trade-offs in this conversation context.'
    case 'connect':
      return 'Explain how the highlighted excerpts (#1, #2, …) relate to and build on each other within the broader conversation.'
    default:
      return undefined
  }
}

function formatSelectionsSection(selections: readonly BtwSelectionPayload[]): string[] {
  if (selections.length === 0) return []
  if (selections.length === 1) {
    const only = selections[0]!
    const out = [
      '\nThe user highlighted the following excerpt from the main conversation and is asking a side question anchored to it:',
      `<highlighted_excerpt>\n${only.text}\n</highlighted_excerpt>`,
    ]
    if (only.context && only.context !== only.text) {
      out.push(`<surrounding_context>\n${only.context}\n</surrounding_context>`)
    }
    return out
  }

  const out: string[] = [
    `\nThe user highlighted ${selections.length} excerpts from the main conversation (referenced as #1..#${selections.length}) and is asking a side question anchored to all of them:`,
  ]
  selections.forEach((sel, idx) => {
    const n = idx + 1
    out.push(`<highlighted_excerpt index="${n}">\n${sel.text}\n</highlighted_excerpt>`)
    if (sel.context && sel.context !== sel.text) {
      out.push(`<surrounding_context index="${n}">\n${sel.context}\n</surrounding_context>`)
    }
  })
  return out
}

function formatUserTurnWithQuotes(text: string, quotes?: readonly string[]): string {
  if (!quotes || quotes.length === 0) return text
  const quoteLines =
    quotes.length === 1
      ? `<attached_excerpt>\n${quotes[0]}\n</attached_excerpt>`
      : quotes
          .map((q, idx) => `<attached_excerpt index="${idx + 1}">\n${q}\n</attached_excerpt>`)
          .join('\n')
  return `${quoteLines}\n\n${text}`
}

/**
 * Assemble the isolated BTW system prompt and multi-turn messages array.
 */
export function buildBtwPrompt(
  snapshot: SessionSnapshot,
  request: BtwStreamRequest,
  route: ResolvedBtwRoute,
  maxContextChars: number,
): { readonly system: string; readonly messages: Message[] } {
  const limited = request.scope === 'selection'
  const transcript = limited ? '' : formatSessionTranscript(snapshot.messages, maxContextChars)
  const excerpts = resolveRequestSelections(request)
  const selections: readonly BtwSelectionPayload[] = limited ? excerpts.map(({ text }) => ({ text })) : excerpts
  const effectivePreset = request.preset ?? selections[0]?.preset
  const isFollowUp = (request.history?.length ?? 0) > 0

  const systemParts: string[] = [
    'You are answering a BTW (By-The-Way) side question for the user alongside their active DeepSeek Harness conversation.',
    'Rules:',
    '- This side conversation is isolated from the main chat and strictly read-only: you have NO tools and cannot edit files, run commands, or browse.',
    '- Answer directly, concisely, and accurately using the main conversation transcript below plus your own knowledge.',
    '- Respond in the same language as the user’s question (match Chinese if the user asks in Chinese).',
    '- Use crisp Markdown formatting when helpful.',
  ]

  if (!limited && snapshot.cwd) {
    systemParts.push(`\nWorkspace directory: ${snapshot.cwd}`)
  }

  if (transcript.length > 0) {
    systemParts.push(`\n<main_conversation_transcript>\n${transcript}\n</main_conversation_transcript>`)
  } else {
    systemParts.push('\n(The main conversation has no prior messages yet.)')
  }

  // On the first turn, place highlighted excerpts in the system framing; on follow-up turns,
  // newly attached excerpts ride on the user message itself so history order stays exact.
  if (selections.length > 0) {
    if (!isFollowUp) systemParts.push(...formatSelectionsSection(selections))
    // A follow-up carries quotes on the latest user message but still has its own intent.
    const extra = presetGuidance(effectivePreset, selections.length)
    if (extra) {
      systemParts.push(`\nTask focus: ${extra}`)
    }
  }

  const messages: Message[] = []
  if (request.history) {
    for (const turn of request.history) {
      if (turn.role === 'user') {
        messages.push(
          createUserMessage({
            content: [{ type: 'text', text: formatUserTurnWithQuotes(turn.text, turn.quotes) }],
            source: { kind: 'user' },
          }),
        )
      } else {
        messages.push(
          createAssistantMessage({
            content: [{ type: 'text', text: turn.text }],
            source: { provider: route.provider, model: route.model },
          }),
        )
      }
    }
  }

  const currentUserText =
    isFollowUp && selections.length > 0
      ? formatUserTurnWithQuotes(
          request.question,
          selections.map((s) => s.text),
        )
      : request.question

  messages.push(
    createUserMessage({
      content: [{ type: 'text', text: currentUserText }],
      source: { kind: 'user' },
    }),
  )

  return {
    system: systemParts.join('\n'),
    messages,
  }
}

/**
 * Read a session's messages & active route without mutating live state.
 * Supports live sessions, persisted cold sessions, and brand-new empty sessions.
 */
export async function loadSessionSnapshot(
  ctx: Context,
  rawSessionId: string,
  signal?: AbortSignal,
): Promise<SessionSnapshot> {
  signal?.throwIfAborted()
  const sessionId = brandString(rawSessionId) as SessionId

  const extractFromSession = (session: Session): SessionSnapshot => {
    const reqCtx = session.requestContext()
    const headerCfg = session.requestHeader()?.config
    const route =
      reqCtx !== undefined
        ? { provider: reqCtx.provider, model: reqCtx.model }
        : headerCfg !== undefined
          ? { provider: headerCfg.provider, model: headerCfg.model }
          : undefined

    return {
      messages: session.deriveMessages(),
      ...(session.header.cwd !== undefined ? { cwd: session.header.cwd } : {}),
      ...(route !== undefined ? { route } : {}),
    }
  }

  const live = ctx.sessions.get(sessionId)
  if (live !== undefined) {
    return extractFromSession(live)
  }

  // Fall back to persisted cold log when viewing an older session.
  const persistence = ctx.get('sessionPersistence')
  if (persistence !== undefined) {
    let handle
    try {
      handle = await persistence.open(sessionId, 'read', signal ? { signal } : {})
    } catch (error) {
      if (error instanceof SessionPersistenceNotFoundError) {
        return { messages: [] }
      }
      throw error
    }
    try {
      const { events } = await handle.read(0, undefined, signal ? { signal } : {})
      const detached = Session.create(sessionId, events, handle.header)
      return extractFromSession(detached)
    } finally {
      await handle.close()
    }
  }

  return { messages: [] }
}

/**
 * Resolve which `(provider, model)` route to use for a BTW call.
 */
export async function resolveBtwRoute(
  ctx: Context,
  snapshot: SessionSnapshot,
  config: BtwEngineConfig,
): Promise<ResolvedBtwRoute> {
  const providers = ctx.llm.listProviders()
  const registeredProviders = new Set(providers.map((p) => p.id))
  const isAvailable = (route: { provider: string; model: string } | undefined): route is ResolvedBtwRoute =>
    route !== undefined &&
    route.provider.length > 0 &&
    route.model.length > 0 &&
    registeredProviders.has(route.provider)

  if (config.provider && config.model) {
    const configured = { provider: config.provider, model: config.model }
    if (isAvailable(configured)) return configured
  }

  if (isAvailable(snapshot.route)) {
    return snapshot.route
  }

  const defaultSel = ctx.get('agentDefaultModel')?.currentSelection()
  if (isAvailable(defaultSel)) {
    return { provider: defaultSel.provider, model: defaultSel.model }
  }

  for (const providerInfo of providers) {
    try {
      const models = await ctx.llm.listModels(providerInfo.id)
      const first = models[0]
      if (first !== undefined) {
        return { provider: first.provider, model: first.id }
      }
    } catch {
      // Skip providers whose model listing fails and try the next registered provider.
    }
  }

  throw new Error('No configured LLM provider/model is available for /btw.')
}

function toBtwUsage(usage: TokenUsage): BtwUsage {
  return {
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    ...(usage.totalTokens !== undefined ? { totalTokens: usage.totalTokens } : {}),
    ...(usage.reasoningTokens !== undefined ? { reasoningTokens: usage.reasoningTokens } : {}),
    ...(usage.cacheReadTokens !== undefined ? { cacheReadTokens: usage.cacheReadTokens } : {}),
  }
}

/**
 * Stream a BTW side-question response as provider-neutral `BtwStreamEvent`s.
 */
export async function* streamBtw(
  ctx: Context,
  request: BtwStreamRequest,
  config: BtwEngineConfig,
  signal?: AbortSignal,
): AsyncGenerator<BtwStreamEvent, void, void> {
  signal?.throwIfAborted()
  // Avoid even reading the main conversation when the user chose excerpts only.
  const snapshot = request.scope === 'selection'
    ? { messages: [] }
    : await loadSessionSnapshot(ctx, request.sessionId, signal)
  const route = await resolveBtwRoute(ctx, snapshot, config)
  const { system, messages } = buildBtwPrompt(snapshot, request, route, config.maxContextChars)

  yield { type: 'meta', provider: route.provider, model: route.model }

  const stream = ctx.llm.stream({
    provider: route.provider,
    model: route.model,
    system,
    messages,
    maxTokens: config.maxOutputTokens,
    ...(signal !== undefined ? { signal } : {}),
  })

  let hasText = false
  const incomplete = { type: 'error', code: 'INCOMPLETE', message: 'Response ended without a complete answer.' } as const
  for await (const chunk of stream) {
    signal?.throwIfAborted()
    switch (chunk.type) {
      case 'reasoning-delta':
        if (chunk.text.length > 0) {
          yield { type: 'reasoning-delta', text: chunk.text }
        }
        break
      case 'text-delta':
        if (chunk.text.trim()) hasText = true
        if (chunk.text.length > 0) {
          yield { type: 'text-delta', text: chunk.text }
        }
        break
      case 'usage':
        yield { type: 'usage', usage: toBtwUsage(chunk.usage) }
        break
      case 'finish':
        if (chunk.reason.kind === 'error') {
          yield {
            type: 'error',
            code: chunk.reason.failure.code,
            message: chunk.reason.failure.message,
          }
        } else if (chunk.reason.kind === 'aborted') {
          yield {
            type: 'error',
            code: 'ABORTED',
            message: chunk.reason.failure.message || 'Request aborted.',
          }
        } else if (hasText && chunk.reason.kind === 'stop') {
          yield { type: 'done', finishKind: chunk.reason.kind }
        } else {
          yield incomplete
        }
        return
      default:
        break
    }
  }

  signal?.throwIfAborted()
  yield incomplete
}

export interface BtwOnceResult {
  readonly text: string
  readonly reasoning: string
  readonly provider: string
  readonly model: string
  readonly usage?: BtwUsage
}

/**
 * Run a single non-streaming BTW turn (used by the Host `/btw <question>` slash command).
 */
export async function runBtwOnce(
  ctx: Context,
  request: BtwStreamRequest,
  config: BtwEngineConfig,
  signal?: AbortSignal,
): Promise<BtwOnceResult> {
  let text = ''
  let reasoning = ''
  let provider = ''
  let model = ''
  let usage: BtwUsage | undefined

  for await (const event of streamBtw(ctx, request, config, signal)) {
    switch (event.type) {
      case 'meta':
        provider = event.provider
        model = event.model
        break
      case 'reasoning-delta':
        reasoning += event.text
        break
      case 'text-delta':
        text += event.text
        break
      case 'usage':
        usage = event.usage
        break
      case 'error':
        throw new Error(`[${event.code}] ${event.message}`)
      case 'done':
        break
    }
  }

  return {
    text: text.trim(),
    reasoning: reasoning.trim(),
    provider,
    model,
    ...(usage !== undefined ? { usage } : {}),
  }
}
