/**
 * dsh-aside, Host (Node) half.
 *
 * Mounts:
 * 1. Carrier-neutral authenticated SSE endpoint `POST /api/dsh-aside/stream`
 *    on `ctx.connection.fetch` (works in both `dsh web` and Electron Desktop).
 * 2. A registered /btw command and an explicit one-shot headless overlay.
 *
 * @module dsh-aside
 */
import { Context } from "@deepseek-ai/cordis";
import z from "@deepseek-ai/schemastery";
import { Message } from "@deepseek-ai/dsh-llm";
/**
 * Shared wire protocol between the Host Cordis plugin and the Web UI client.
 * Zero Node-only or DOM-only imports so both bundles share one contract.
 */
export declare const PLUGIN_NAME = "dsh-aside";
export declare const BTW_STREAM_PATH = "/api/dsh-aside/stream";
export declare const BTW_SIDEBAR_TAB_ID = "dsh-aside";
export declare const BTW_SIDEBAR_TAB_KIND = "btw";
type BtwPresetId = 'explain' | 'example' | 'deep-dive' | 'compare' | 'connect';
interface BtwSelectionPayload {
  /** Exact text highlighted by the user in the chat transcript. */
  readonly text: string;
  /** Optional surrounding paragraph/block text for disambiguation. */
  readonly context?: string;
  /** Optional preset action that triggered this question. */
  readonly preset?: BtwPresetId;
}
interface BtwHistoryTurn {
  readonly role: 'user' | 'assistant';
  readonly text: string;
  /** Optional excerpts newly attached to this specific historical user turn. */
  readonly quotes?: readonly string[];
}
type BtwScope = 'conversation' | 'selection';
interface BtwStreamRequest {
  readonly scope?: BtwScope;
  readonly sessionId: string;
  readonly question: string;
  /** Single highlighted excerpt (kept for backwards compatibility). */
  readonly selection?: BtwSelectionPayload;
  /** One or more highlighted excerpts stacked by the user (takes precedence over `selection`). */
  readonly selections?: readonly BtwSelectionPayload[];
  /** Optional preset intent for the current question. */
  readonly preset?: BtwPresetId;
  /** Prior turns within this isolated BTW side-thread (multi-turn follow-up). */
  readonly history?: readonly BtwHistoryTurn[];
}
interface BtwUsage {
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly totalTokens?: number;
  readonly reasoningTokens?: number;
  readonly cacheReadTokens?: number;
}
type BtwStreamEvent = {
  readonly type: 'meta';
  readonly provider: string;
  readonly model: string;
} | {
  readonly type: 'reasoning-delta';
  readonly text: string;
} | {
  readonly type: 'text-delta';
  readonly text: string;
} | {
  readonly type: 'usage';
  readonly usage: BtwUsage;
} | {
  readonly type: 'done';
  readonly finishKind: string;
} | {
  readonly type: 'error';
  readonly code: string;
  readonly message: string;
};
export declare const MAX_SELECTIONS = 8;
/**
 * Return the normalized ordered list of highlighted excerpts from a request
 * (merging legacy single `selection` and multi `selections`).
 */
export declare function resolveRequestSelections(request: Pick<BtwStreamRequest, 'selection' | 'selections'>): readonly BtwSelectionPayload[];
type ParseBtwRequestResult = {
  readonly ok: true;
  readonly value: BtwStreamRequest;
} | {
  readonly ok: false;
  readonly message: string;
};
/**
 * Validate and normalize an untrusted JSON request payload for `/api/dsh-aside/stream`.
 */
export declare function parseBtwStreamRequest(raw: unknown): ParseBtwRequestResult;
/** Encode one stream event as a single SSE frame (`data: ...\n\n`). */
export declare function encodeSseEvent(event: BtwStreamEvent): string;
interface BtwEngineConfig {
  /** Optional explicit provider override (must be paired with `model`). */
  readonly provider?: string;
  /** Optional explicit model override (must be paired with `provider`). */
  readonly model?: string;
  /** Character ceiling for the flattened main-session transcript context. */
  readonly maxContextChars: number;
  /** Maximum output tokens for each BTW answer. */
  readonly maxOutputTokens: number;
}
interface SessionSnapshot {
  readonly messages: readonly Message[];
  readonly cwd?: string;
  readonly route?: {
    readonly provider: string;
    readonly model: string;
  };
}
interface ResolvedBtwRoute {
  readonly provider: string;
  readonly model: string;
}
/**
 * Flatten the main session's derived messages into a safe, tool-free, tail-preserving
 * textual transcript. Flattening avoids invalid wire sequences when the main agent is
 * mid-turn (e.g. a pending tool-call without a matching tool-result) and guarantees the
 * side LLM call stays strictly read-only.
 */
export declare function formatSessionTranscript(messages: readonly Message[], maxChars: number): string;
/**
 * Assemble the isolated BTW system prompt and multi-turn messages array.
 */
export declare function buildBtwPrompt(snapshot: SessionSnapshot, request: BtwStreamRequest, route: ResolvedBtwRoute, maxContextChars: number): {
  readonly system: string;
  readonly messages: Message[];
};
/**
 * Read a session's messages & active route without mutating live state.
 * Supports live sessions, persisted cold sessions, and brand-new empty sessions.
 */
export declare function loadSessionSnapshot(ctx: Context, rawSessionId: string, signal?: AbortSignal): Promise<SessionSnapshot>;
/**
 * Resolve which `(provider, model)` route to use for a BTW call.
 */
export declare function resolveBtwRoute(ctx: Context, snapshot: SessionSnapshot, config: BtwEngineConfig): Promise<ResolvedBtwRoute>;
/**
 * Stream a BTW side-question response as provider-neutral `BtwStreamEvent`s.
 */
export declare function streamBtw(ctx: Context, request: BtwStreamRequest, config: BtwEngineConfig, signal?: AbortSignal): AsyncGenerator<BtwStreamEvent, void, void>;
interface BtwOnceResult {
  readonly text: string;
  readonly reasoning: string;
  readonly provider: string;
  readonly model: string;
  readonly usage?: BtwUsage;
}
/**
 * Run a single non-streaming BTW turn (used by the Host `/btw <question>` slash command).
 */
export declare function runBtwOnce(ctx: Context, request: BtwStreamRequest, config: BtwEngineConfig, signal?: AbortSignal): Promise<BtwOnceResult>;
export declare const name = "dsh-aside";
export declare const inject: string[];
export interface Config {
  /** Only set by the optional overlay that replaces the stock one-shot runner. */
  asideOnly?: boolean;
  /** Optional provider override for BTW calls (falls back to current session model). */
  provider?: string;
  /** Optional model override for BTW calls (must be set together with `provider`). */
  model?: string;
  /** Character ceiling for the flattened main-session transcript context. */
  maxContextChars: number;
  /** Maximum output tokens for each BTW answer. */
  maxOutputTokens: number;
}
export declare const Config: z<Config>;
export declare function apply(ctx: Context, config: Config): void;
export type { BtwEngineConfig, BtwHistoryTurn, BtwOnceResult, BtwPresetId, BtwScope, BtwSelectionPayload, BtwStreamEvent, BtwStreamRequest, BtwUsage, SessionSnapshot };