import { randomUUID } from "node:crypto";
import z from "@deepseek-ai/schemastery";
import { brandString } from "@deepseek-ai/dsh-brand";
import { createAssistantMessage, createUserMessage } from "@deepseek-ai/dsh-llm";
import { Session } from "@deepseek-ai/dsh-session";
import { SessionPersistenceNotFoundError } from "@deepseek-ai/dsh-session-persistence";
// src/protocol.ts
/**
* Shared wire protocol between the Host Cordis plugin and the Web UI client.
* Zero Node-only or DOM-only imports so both bundles share one contract.
*/
const PLUGIN_NAME = "dsh-aside";
const BTW_STREAM_PATH = "/api/dsh-aside/stream";
const BTW_SIDEBAR_TAB_ID = "dsh-aside";
const BTW_SIDEBAR_TAB_KIND = "btw";
const MAX_QUESTION_CHARS = 12e3;
const MAX_SELECTION_CHARS = 8e3;
const MAX_CONTEXT_SNIPPET_CHARS = 8e3;
const MAX_SELECTIONS = 8;
const MAX_HISTORY_TURN_CHARS = 16e3;
const MAX_HISTORY_QUOTES = 8;
const VALID_PRESETS = /* @__PURE__ */ new Set([
	"explain",
	"example",
	"deep-dive",
	"compare",
	"connect"
]);
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parsePreset(value) {
	return typeof value === "string" && VALID_PRESETS.has(value) ? value : void 0;
}
function parseSelectionItem(raw, fieldLabel) {
	if (!isRecord(raw)) return {
		ok: false,
		message: `${fieldLabel} must be an object.`
	};
	const selText = typeof raw["text"] === "string" ? raw["text"].trim() : "";
	if (selText.length === 0) return {
		ok: false,
		message: `${fieldLabel}.text must be a non-empty string.`
	};
	const selContextRaw = typeof raw["context"] === "string" ? raw["context"].trim() : void 0;
	const preset = parsePreset(raw["preset"]);
	return {
		ok: true,
		value: {
			text: selText.slice(0, MAX_SELECTION_CHARS),
			...selContextRaw && selContextRaw.length > 0 ? { context: selContextRaw.slice(0, MAX_CONTEXT_SNIPPET_CHARS) } : {},
			...preset !== void 0 ? { preset } : {}
		}
	};
}
/**
* Return the normalized ordered list of highlighted excerpts from a request
* (merging legacy single `selection` and multi `selections`).
*/
function resolveRequestSelections(request) {
	if (request.selections && request.selections.length > 0) return request.selections;
	if (request.selection) return [request.selection];
	return [];
}
/**
* Validate and normalize an untrusted JSON request payload for `/api/dsh-aside/stream`.
*/
function parseBtwStreamRequest(raw) {
	if (!isRecord(raw)) return {
		ok: false,
		message: "Request body must be a JSON object."
	};
	const sessionId = typeof raw["sessionId"] === "string" ? raw["sessionId"].trim() : "";
	if (sessionId.length === 0 || sessionId.length > 256) return {
		ok: false,
		message: "sessionId must be a non-empty string."
	};
	const question = typeof raw["question"] === "string" ? raw["question"].trim() : "";
	if (question.length === 0) return {
		ok: false,
		message: "question must be a non-empty string."
	};
	if (question.length > MAX_QUESTION_CHARS) return {
		ok: false,
		message: `question exceeds maximum length (${MAX_QUESTION_CHARS}).`
	};
	const scope = raw["scope"];
	if (scope !== void 0 && scope !== "conversation" && scope !== "selection") return {
		ok: false,
		message: "Unsupported context scope."
	};
	let selection;
	if (raw["selection"] !== void 0) {
		const parsed = parseSelectionItem(raw["selection"], "selection");
		if (!parsed.ok) return parsed;
		selection = parsed.value;
	}
	let selections;
	if (raw["selections"] !== void 0) {
		if (!Array.isArray(raw["selections"])) return {
			ok: false,
			message: "selections must be an array when provided."
		};
		selections = [];
		for (const item of raw["selections"].slice(0, 8)) {
			const parsed = parseSelectionItem(item, "selections[]");
			if (!parsed.ok) return parsed;
			selections.push(parsed.value);
		}
	}
	const topPreset = parsePreset(raw["preset"]) ?? selection?.preset ?? selections?.[0]?.preset;
	let history;
	if (raw["history"] !== void 0) {
		if (!Array.isArray(raw["history"])) return {
			ok: false,
			message: "history must be an array when provided."
		};
		const trimmed = raw["history"].slice(-40);
		history = [];
		for (const item of trimmed) {
			if (!isRecord(item)) return {
				ok: false,
				message: "Each history entry must be an object."
			};
			const role = item["role"];
			const text = typeof item["text"] === "string" ? item["text"] : "";
			if (role !== "user" && role !== "assistant") return {
				ok: false,
				message: "history entry role must be \"user\" or \"assistant\"."
			};
			if (text.trim().length === 0) continue;
			let quotes;
			if (Array.isArray(item["quotes"])) quotes = item["quotes"].filter((q) => typeof q === "string" && q.trim().length > 0).slice(0, MAX_HISTORY_QUOTES).map((q) => q.trim().slice(0, MAX_SELECTION_CHARS));
			history.push({
				role,
				text: text.slice(0, MAX_HISTORY_TURN_CHARS),
				...quotes && quotes.length > 0 ? { quotes } : {}
			});
		}
	}
	if (scope === "selection" && !selection && !selections?.length && !history?.length) return {
		ok: false,
		message: "Select an excerpt before asking."
	};
	return {
		ok: true,
		value: {
			...scope ? { scope } : {},
			sessionId,
			question,
			...selection !== void 0 ? { selection } : {},
			...selections !== void 0 && selections.length > 0 ? { selections } : {},
			...topPreset !== void 0 ? { preset: topPreset } : {},
			...history !== void 0 && history.length > 0 ? { history } : {}
		}
	};
}
/** Encode one stream event as a single SSE frame (`data: ...\n\n`). */
function encodeSseEvent(event) {
	return `data: ${JSON.stringify(event)}\n\n`;
}
// src/btw-engine.ts
const MAX_TOOL_ARGS_CHARS = 240;
const MAX_TOOL_RESULT_CHARS = 600;
function truncateInline(text, limit) {
	const normalized = text.trim();
	if (normalized.length <= limit) return normalized;
	return `${normalized.slice(0, Math.max(0, limit - 1)).trimEnd()}…`;
}
function summarizeContentBlocks(blocks) {
	const parts = [];
	for (const block of blocks) switch (block.type) {
		case "text": {
			const t = block.text.trim();
			if (t.length > 0) parts.push(t);
			break;
		}
		case "reasoning": break;
		case "image":
			parts.push("[Image attachment]");
			break;
		case "file":
			parts.push(`[File: ${block.attachment.name}]`);
			break;
		case "tool-call": {
			const args = truncateInline(block.arguments, MAX_TOOL_ARGS_CHARS);
			parts.push(`[Tool call: ${block.name}(${args})]`);
			break;
		}
	}
	return parts.join("\n");
}
/**
* Flatten the main session's derived messages into a safe, tool-free, tail-preserving
* textual transcript. Flattening avoids invalid wire sequences when the main agent is
* mid-turn (e.g. a pending tool-call without a matching tool-result) and guarantees the
* side LLM call stays strictly read-only.
*/
function formatSessionTranscript(messages, maxChars) {
	const entries = [];
	for (const msg of messages) {
		if (msg.role === "system" || msg.role === "developer") continue;
		const body = summarizeContentBlocks(msg.content);
		if (body.length === 0) continue;
		if (msg.role === "tool") {
			const label = msg.isError ? "Tool error" : "Tool result";
			entries.push(`${label}:\n${truncateInline(body, MAX_TOOL_RESULT_CHARS)}`);
		} else if (msg.role === "user") entries.push(`User:\n${body}`);
		else if (msg.role === "assistant") entries.push(`Assistant:\n${body}`);
	}
	if (entries.length === 0) return "";
	const kept = [];
	let used = 0;
	let truncated = false;
	for (let i = entries.length - 1; i >= 0; i--) {
		const entry = entries[i];
		const separator = kept.length > 0 ? 5 : 0;
		if (used + entry.length + separator <= maxChars) {
			kept.push(entry);
			used += entry.length + separator;
		} else if (kept.length === 0) {
			const tail = entry.slice(Math.max(0, entry.length - maxChars));
			kept.push(`…${tail}`);
			truncated = true;
			break;
		} else {
			truncated = true;
			break;
		}
	}
	kept.reverse();
	return `${truncated ? "[Earlier conversation turns omitted for brevity]\n---\n" : ""}${kept.join("\n---\n")}`;
}
function presetGuidance(preset, selectionCount) {
	switch (preset) {
		case "explain": return selectionCount > 1 ? "Focus on explaining each of the highlighted excerpts clearly and concisely in the context of the main conversation. Avoid unnecessary preamble." : "Focus on explaining the selected excerpt clearly and concisely in the context of the main conversation. Avoid unnecessary preamble.";
		case "example": return "Provide a concrete, intuitive example (or short runnable snippet) illustrating the selected excerpt(s) in the context of the main conversation.";
		case "deep-dive": return "Provide a structured deep dive into the selected excerpt(s): underlying mechanism, design trade-offs, edge cases, and potential pitfalls.";
		case "compare": return "Compare and contrast the highlighted excerpts (#1, #2, …): key similarities, differences, potential contradictions, and trade-offs in this conversation context.";
		case "connect": return "Explain how the highlighted excerpts (#1, #2, …) relate to and build on each other within the broader conversation.";
		default: return;
	}
}
function formatSelectionsSection(selections) {
	if (selections.length === 0) return [];
	if (selections.length === 1) {
		const only = selections[0];
		const out = ["\nThe user highlighted the following excerpt from the main conversation and is asking a side question anchored to it:", `<highlighted_excerpt>\n${only.text}\n</highlighted_excerpt>`];
		if (only.context && only.context !== only.text) out.push(`<surrounding_context>\n${only.context}\n</surrounding_context>`);
		return out;
	}
	const out = [`\nThe user highlighted ${selections.length} excerpts from the main conversation (referenced as #1..#${selections.length}) and is asking a side question anchored to all of them:`];
	selections.forEach((sel, idx) => {
		const n = idx + 1;
		out.push(`<highlighted_excerpt index="${n}">\n${sel.text}\n</highlighted_excerpt>`);
		if (sel.context && sel.context !== sel.text) out.push(`<surrounding_context index="${n}">\n${sel.context}\n</surrounding_context>`);
	});
	return out;
}
function formatUserTurnWithQuotes(text, quotes) {
	if (!quotes || quotes.length === 0) return text;
	return `${quotes.length === 1 ? `<attached_excerpt>\n${quotes[0]}\n</attached_excerpt>` : quotes.map((q, idx) => `<attached_excerpt index="${idx + 1}">\n${q}\n</attached_excerpt>`).join("\n")}\n\n${text}`;
}
/**
* Assemble the isolated BTW system prompt and multi-turn messages array.
*/
function buildBtwPrompt(snapshot, request, route, maxContextChars) {
	const limited = request.scope === "selection";
	const transcript = limited ? "" : formatSessionTranscript(snapshot.messages, maxContextChars);
	const excerpts = resolveRequestSelections(request);
	const selections = limited ? excerpts.map(({ text }) => ({ text })) : excerpts;
	const effectivePreset = request.preset ?? selections[0]?.preset;
	const isFollowUp = (request.history?.length ?? 0) > 0;
	const systemParts = [
		"You are answering a BTW (By-The-Way) side question for the user alongside their active DeepSeek Harness conversation.",
		"Rules:",
		"- This side conversation is isolated from the main chat and strictly read-only: you have NO tools and cannot edit files, run commands, or browse.",
		"- Answer directly, concisely, and accurately using the main conversation transcript below plus your own knowledge.",
		"- Respond in the same language as the user’s question (match Chinese if the user asks in Chinese).",
		"- Use crisp Markdown formatting when helpful."
	];
	if (!limited && snapshot.cwd) systemParts.push(`\nWorkspace directory: ${snapshot.cwd}`);
	if (transcript.length > 0) systemParts.push(`\n<main_conversation_transcript>\n${transcript}\n</main_conversation_transcript>`);
	else systemParts.push("\n(The main conversation has no prior messages yet.)");
	if (selections.length > 0) {
		if (!isFollowUp) systemParts.push(...formatSelectionsSection(selections));
		const extra = presetGuidance(effectivePreset, selections.length);
		if (extra) systemParts.push(`\nTask focus: ${extra}`);
	}
	const messages = [];
	if (request.history) for (const turn of request.history) if (turn.role === "user") messages.push(createUserMessage({
		content: [{
			type: "text",
			text: formatUserTurnWithQuotes(turn.text, turn.quotes)
		}],
		source: { kind: "user" }
	}));
	else messages.push(createAssistantMessage({
		content: [{
			type: "text",
			text: turn.text
		}],
		source: {
			provider: route.provider,
			model: route.model
		}
	}));
	const currentUserText = isFollowUp && selections.length > 0 ? formatUserTurnWithQuotes(request.question, selections.map((s) => s.text)) : request.question;
	messages.push(createUserMessage({
		content: [{
			type: "text",
			text: currentUserText
		}],
		source: { kind: "user" }
	}));
	return {
		system: systemParts.join("\n"),
		messages
	};
}
/**
* Read a session's messages & active route without mutating live state.
* Supports live sessions, persisted cold sessions, and brand-new empty sessions.
*/
async function loadSessionSnapshot(ctx, rawSessionId, signal) {
	signal?.throwIfAborted();
	const sessionId = brandString(rawSessionId);
	const extractFromSession = (session) => {
		const reqCtx = session.requestContext();
		const headerCfg = session.requestHeader()?.config;
		const route = reqCtx !== void 0 ? {
			provider: reqCtx.provider,
			model: reqCtx.model
		} : headerCfg !== void 0 ? {
			provider: headerCfg.provider,
			model: headerCfg.model
		} : void 0;
		return {
			messages: session.deriveMessages(),
			...session.header.cwd !== void 0 ? { cwd: session.header.cwd } : {},
			...route !== void 0 ? { route } : {}
		};
	};
	const live = ctx.sessions.get(sessionId);
	if (live !== void 0) return extractFromSession(live);
	const persistence = ctx.get("sessionPersistence");
	if (persistence !== void 0) {
		let handle;
		try {
			handle = await persistence.open(sessionId, "read", signal ? { signal } : {});
		} catch (error) {
			if (error instanceof SessionPersistenceNotFoundError) return { messages: [] };
			throw error;
		}
		try {
			const { events } = await handle.read(0, void 0, signal ? { signal } : {});
			return extractFromSession(Session.create(sessionId, events, handle.header));
		} finally {
			await handle.close();
		}
	}
	return { messages: [] };
}
/**
* Resolve which `(provider, model)` route to use for a BTW call.
*/
async function resolveBtwRoute(ctx, snapshot, config) {
	const providers = ctx.llm.listProviders();
	const registeredProviders = new Set(providers.map((p) => p.id));
	const isAvailable = (route) => route !== void 0 && route.provider.length > 0 && route.model.length > 0 && registeredProviders.has(route.provider);
	if (config.provider && config.model) {
		const configured = {
			provider: config.provider,
			model: config.model
		};
		if (isAvailable(configured)) return configured;
	}
	if (isAvailable(snapshot.route)) return snapshot.route;
	const defaultSel = ctx.get("agentDefaultModel")?.currentSelection();
	if (isAvailable(defaultSel)) return {
		provider: defaultSel.provider,
		model: defaultSel.model
	};
	for (const providerInfo of providers) try {
		const first = (await ctx.llm.listModels(providerInfo.id))[0];
		if (first !== void 0) return {
			provider: first.provider,
			model: first.id
		};
	} catch {}
	throw new Error("No configured LLM provider/model is available for /btw.");
}
function toBtwUsage(usage) {
	return {
		inputTokens: usage.inputTokens,
		outputTokens: usage.outputTokens,
		...usage.totalTokens !== void 0 ? { totalTokens: usage.totalTokens } : {},
		...usage.reasoningTokens !== void 0 ? { reasoningTokens: usage.reasoningTokens } : {},
		...usage.cacheReadTokens !== void 0 ? { cacheReadTokens: usage.cacheReadTokens } : {}
	};
}
/**
* Stream a BTW side-question response as provider-neutral `BtwStreamEvent`s.
*/
async function* streamBtw(ctx, request, config, signal) {
	signal?.throwIfAborted();
	const snapshot = request.scope === "selection" ? { messages: [] } : await loadSessionSnapshot(ctx, request.sessionId, signal);
	const route = await resolveBtwRoute(ctx, snapshot, config);
	const { system, messages } = buildBtwPrompt(snapshot, request, route, config.maxContextChars);
	yield {
		type: "meta",
		provider: route.provider,
		model: route.model
	};
	const stream = ctx.llm.stream({
		provider: route.provider,
		model: route.model,
		system,
		messages,
		maxTokens: config.maxOutputTokens,
		...signal !== void 0 ? { signal } : {}
	});
	let hasText = false;
	const incomplete = {
		type: "error",
		code: "INCOMPLETE",
		message: "Response ended without a complete answer."
	};
	for await (const chunk of stream) {
		signal?.throwIfAborted();
		switch (chunk.type) {
			case "reasoning-delta":
				if (chunk.text.length > 0) yield {
					type: "reasoning-delta",
					text: chunk.text
				};
				break;
			case "text-delta":
				if (chunk.text.trim()) hasText = true;
				if (chunk.text.length > 0) yield {
					type: "text-delta",
					text: chunk.text
				};
				break;
			case "usage":
				yield {
					type: "usage",
					usage: toBtwUsage(chunk.usage)
				};
				break;
			case "finish":
				if (chunk.reason.kind === "error") yield {
					type: "error",
					code: chunk.reason.failure.code,
					message: chunk.reason.failure.message
				};
				else if (chunk.reason.kind === "aborted") yield {
					type: "error",
					code: "ABORTED",
					message: chunk.reason.failure.message || "Request aborted."
				};
				else if (hasText && chunk.reason.kind === "stop") yield {
					type: "done",
					finishKind: chunk.reason.kind
				};
				else yield incomplete;
				return;
		}
	}
	signal?.throwIfAborted();
	yield incomplete;
}
/**
* Run a single non-streaming BTW turn (used by the Host `/btw <question>` slash command).
*/
async function runBtwOnce(ctx, request, config, signal) {
	let text = "";
	let reasoning = "";
	let provider = "";
	let model = "";
	let usage;
	for await (const event of streamBtw(ctx, request, config, signal)) switch (event.type) {
		case "meta":
			provider = event.provider;
			model = event.model;
			break;
		case "reasoning-delta":
			reasoning += event.text;
			break;
		case "text-delta":
			text += event.text;
			break;
		case "usage":
			usage = event.usage;
			break;
		case "error": throw new Error(`[${event.code}] ${event.message}`);
	}
	return {
		text: text.trim(),
		reasoning: reasoning.trim(),
		provider,
		model,
		...usage !== void 0 ? { usage } : {}
	};
}
// src/index.ts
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
const name = PLUGIN_NAME;
const inject = ["llm", "sessions"];
const Config = z.object({
	asideOnly: z.boolean().default(false),
	provider: z.string().description("Optional LLM provider override for /btw requests"),
	model: z.string().description("Optional LLM model override for /btw requests"),
	maxContextChars: z.natural().default(32e3).description("Max characters of main-chat transcript included in BTW context"),
	maxOutputTokens: z.natural().default(2048).description("Max output tokens for each BTW answer")
});
function connectionOf(ctx) {
	return Reflect.get(ctx, "connection");
}
function createSseStreamResponse(ctx, request, engineConfig, lifetime) {
	return (async () => {
		let rawBody;
		try {
			rawBody = await request.json();
		} catch {
			return new Response(JSON.stringify({ error: "Invalid JSON request body." }), {
				status: 400,
				headers: { "content-type": "application/json; charset=utf-8" }
			});
		}
		const parsed = parseBtwStreamRequest(rawBody);
		if (!parsed.ok) return new Response(JSON.stringify({ error: parsed.message }), {
			status: 400,
			headers: { "content-type": "application/json; charset=utf-8" }
		});
		const btwRequest = parsed.value;
		const encoder = new TextEncoder();
		const abortController = new AbortController();
		const combinedSignal = AbortSignal.any([
			request.signal,
			abortController.signal,
			lifetime
		]);
		const body = new ReadableStream({
			async start(controller) {
				try {
					for await (const event of streamBtw(ctx, btwRequest, engineConfig, combinedSignal)) {
						if (combinedSignal.aborted) break;
						controller.enqueue(encoder.encode(encodeSseEvent(event)));
					}
				} catch (error) {
					if (!combinedSignal.aborted) {
						const message = error instanceof Error ? error.message : String(error);
						controller.enqueue(encoder.encode(encodeSseEvent({
							type: "error",
							code: "BTW_INTERNAL",
							message
						})));
					}
				} finally {
					try {
						controller.close();
					} catch {}
				}
			},
			cancel() {
				abortController.abort(/* @__PURE__ */ new Error("BTW SSE stream cancelled by client"));
			}
		});
		return new Response(body, {
			status: 200,
			headers: {
				"content-type": "text/event-stream; charset=utf-8",
				"cache-control": "no-cache, no-transform",
				"x-accel-buffering": "no"
			}
		});
	})();
}
function startAsideOnly(ctx, config) {
	const services = ctx;
	const exit = services.get("appExit");
	if (!exit) throw new Error("The headless launcher is required.");
	const controller = new AbortController();
	ctx.effect(() => () => controller.abort(), "dsh-aside: headless cancellation");
	const run = async () => {
		await services.get("loader")?.await();
		const startup = services.get("headlessStartup");
		const question = /^\/btw\s+([\s\S]+)$/.exec(startup?.task?.trim() ?? "")?.[1];
		if (!question) throw new Error("Usage: /btw <question>");
		const parsed = parseBtwStreamRequest({
			sessionId: startup.sessionId ?? randomUUID(),
			question
		});
		if (!parsed.ok) throw new Error(parsed.message);
		const result = await runBtwOnce(ctx, parsed.value, config, controller.signal);
		process.stdout.write(result.text + "\n");
		exit(0);
	};
	run().catch((error) => {
		if (controller.signal.aborted) return;
		process.stderr.write((error instanceof Error ? error.message : String(error)) + "\n");
		exit(1);
	});
}
function apply(ctx, config) {
	const engineConfig = {
		...config.provider ? { provider: config.provider } : {},
		...config.model ? { model: config.model } : {},
		maxContextChars: config.maxContextChars ?? 32e3,
		maxOutputTokens: config.maxOutputTokens ?? 2048
	};
	if (config.asideOnly) return startAsideOnly(ctx, engineConfig);
	const lifetime = new AbortController();
	ctx.effect(() => () => lifetime.abort(), "dsh-aside: cancel active requests");
	ctx.inject(["connection"], (connCtx) => {
		const conn = connectionOf(connCtx);
		if (!conn) return;
		connCtx.effect(() => conn.fetch.register({
			path: BTW_STREAM_PATH,
			methods: ["POST"],
			requestBody: "buffered",
			fetch: (request) => createSseStreamResponse(ctx, request, engineConfig, lifetime.signal)
		}), "dsh-aside: stream route");
	});
	ctx.inject(["commands"], (cmdCtx) => {
		cmdCtx.effect(() => cmdCtx.commands.register({
			name: "btw",
			recordInput: false,
			description: "Ask a quick side question without polluting the main conversation",
			input: { hint: "<question>" },
			handler: async (invocation) => {
				const question = invocation.rawInput.trim();
				if (question.length === 0) return {
					kind: "error",
					text: "Usage: /btw <question> (or highlight text in chat to ask inline)."
				};
				const parsed = parseBtwStreamRequest({
					sessionId: String(invocation.agent.session.id),
					question
				});
				if (!parsed.ok) return {
					kind: "error",
					text: parsed.message
				};
				try {
					return {
						kind: "success",
						text: (await runBtwOnce(ctx, parsed.value, engineConfig, invocation.signal ? AbortSignal.any([invocation.signal, lifetime.signal]) : lifetime.signal)).text || "(Empty response)"
					};
				} catch (error) {
					return {
						kind: "error",
						text: error instanceof Error ? error.message : String(error)
					};
				}
			}
		}), "dsh-aside: /btw command");
	});
}
export { BTW_SIDEBAR_TAB_ID, BTW_SIDEBAR_TAB_KIND, BTW_STREAM_PATH, Config, MAX_SELECTIONS, PLUGIN_NAME, apply, buildBtwPrompt, encodeSseEvent, formatSessionTranscript, inject, loadSessionSnapshot, name, parseBtwStreamRequest, resolveBtwRoute, resolveRequestSelections, runBtwOnce, streamBtw };
