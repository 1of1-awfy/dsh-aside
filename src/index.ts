/**
 * dsh-aside, Host (Node) half.
 *
 * Mounts:
 * 1. Carrier-neutral authenticated SSE endpoint `POST /api/dsh-aside/stream`
 *    on `ctx.connection.fetch` (works in both `dsh web` and Electron Desktop).
 * 2. Host `/btw <question>` slash command on `ctx.commands` (works in Web, TUI,
 *    and headless sessions; Web UI decorates bare `/btw` to open the BTW surface).
 *
 * @module dsh-aside
 */

import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type {} from '@deepseek-ai/dsh-commands'
import type { HostConnectionHandle } from '@deepseek-ai/dsh-client-connection'
import {
  BTW_STREAM_PATH,
  PLUGIN_NAME,
  encodeSseEvent,
  parseBtwStreamRequest,
} from './protocol.ts'
import { runBtwOnce, streamBtw, type BtwEngineConfig } from './btw-engine.ts'

export {
  BTW_SIDEBAR_TAB_ID,
  BTW_SIDEBAR_TAB_KIND,
  BTW_STREAM_PATH,
  MAX_SELECTIONS,
  PLUGIN_NAME,
  encodeSseEvent,
  parseBtwStreamRequest,
  resolveRequestSelections,
  type BtwHistoryTurn,
  type BtwPresetId,
  type BtwScope,
  type BtwSelectionPayload,
  type BtwStreamEvent,
  type BtwStreamRequest,
  type BtwUsage,
} from './protocol.ts'
export {
  buildBtwPrompt,
  formatSessionTranscript,
  loadSessionSnapshot,
  resolveBtwRoute,
  runBtwOnce,
  streamBtw,
  type BtwEngineConfig,
  type BtwOnceResult,
  type SessionSnapshot,
} from './btw-engine.ts'

export const name = PLUGIN_NAME

export const inject = ['llm', 'sessions']

export interface Config {
  /** Optional provider override for BTW calls (falls back to current session model). */
  provider?: string
  /** Optional model override for BTW calls (must be set together with `provider`). */
  model?: string
  /** Character ceiling for the flattened main-session transcript context. */
  maxContextChars: number
  /** Maximum output tokens for each BTW answer. */
  maxOutputTokens: number
}

export const Config: z<Config> = z.object({
  provider: z.string().description('Optional LLM provider override for /btw requests'),
  model: z.string().description('Optional LLM model override for /btw requests'),
  maxContextChars: z.natural().default(32_000).description('Max characters of main-chat transcript included in BTW context'),
  maxOutputTokens: z.natural().default(2_048).description('Max output tokens for each BTW answer'),
})

function connectionOf(ctx: Context): HostConnectionHandle | undefined {
  return Reflect.get(ctx, 'connection') as HostConnectionHandle | undefined
}

function createSseStreamResponse(
  ctx: Context,
  request: Request,
  engineConfig: BtwEngineConfig,
): Promise<Response> {
  return (async () => {
    let rawBody: unknown
    try {
      rawBody = await request.json()
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
        status: 400,
        headers: { 'content-type': 'application/json; charset=utf-8' },
      })
    }

    const parsed = parseBtwStreamRequest(rawBody)
    if (!parsed.ok) {
      return new Response(JSON.stringify({ error: parsed.message }), {
        status: 400,
        headers: { 'content-type': 'application/json; charset=utf-8' },
      })
    }

    const btwRequest = parsed.value
    const encoder = new TextEncoder()
    const abortController = new AbortController()
    const combinedSignal = AbortSignal.any([request.signal, abortController.signal])

    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const event of streamBtw(ctx, btwRequest, engineConfig, combinedSignal)) {
            if (combinedSignal.aborted) break
            controller.enqueue(encoder.encode(encodeSseEvent(event)))
          }
        } catch (error) {
          if (!combinedSignal.aborted) {
            const message = error instanceof Error ? error.message : String(error)
            controller.enqueue(
              encoder.encode(
                encodeSseEvent({
                  type: 'error',
                  code: 'BTW_INTERNAL',
                  message,
                }),
              ),
            )
          }
        } finally {
          try {
            controller.close()
          } catch {
            // Stream already closed or cancelled by consumer.
          }
        }
      },
      cancel() {
        abortController.abort(new Error('BTW SSE stream cancelled by client'))
      },
    })

    return new Response(body, {
      status: 200,
      headers: {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache, no-transform',
        'x-accel-buffering': 'no',
      },
    })
  })()
}

export function apply(ctx: Context, config: Config): void {
  const engineConfig: BtwEngineConfig = {
    ...(config.provider ? { provider: config.provider } : {}),
    ...(config.model ? { model: config.model } : {}),
    maxContextChars: config.maxContextChars ?? 32_000,
    maxOutputTokens: config.maxOutputTokens ?? 2_048,
  }

  // Register the authenticated SSE endpoint whenever a client connection carrier is mounted.
  ctx.inject(['connection'], (connCtx) => {
    const conn = connectionOf(connCtx)
    if (!conn) return
    connCtx.effect(
      () =>
        conn.fetch.register({
          path: BTW_STREAM_PATH,
          methods: ['POST'],
          requestBody: 'buffered',
          fetch: (request) => createSseStreamResponse(ctx, request, engineConfig),
        }),
      'dsh-aside: stream route',
    )
  })

  // Register the `/btw` human slash command for Web, TUI, and headless surfaces.
  ctx.inject(['commands'], (cmdCtx) => {
    cmdCtx.effect(
      () =>
        cmdCtx.commands.register({
          name: 'btw',
          description: 'Ask a quick side question without polluting the main conversation',
          input: { hint: '<question>' },
          handler: async (invocation) => {
            const question = invocation.rawInput.trim()
            if (question.length === 0) {
              return {
                kind: 'error',
                text: 'Usage: /btw <question> (or highlight text in chat to ask inline).',
              }
            }
            try {
              const result = await runBtwOnce(
                ctx,
                {
                  sessionId: String(invocation.agent.session.id),
                  question,
                },
                engineConfig,
                invocation.signal,
              )
              return {
                kind: 'success',
                text: result.text || '(Empty response)',
              }
            } catch (error) {
              return {
                kind: 'error',
                text: error instanceof Error ? error.message : String(error),
              }
            }
          },
        }),
      'dsh-aside: /btw command',
    )
  })
}
