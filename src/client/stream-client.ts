/**
 * Carrier-neutral SSE fetch client for `/api/dsh-aside/stream`.
 *
 * Respects DSH's `__DSH_TRANSPORT__.fetch` hook (used by Electron Desktop / custom shells)
 * and falls back to `globalThis.fetch` (used by `dsh web` over loopback HTTP).
 */

import { BTW_STREAM_PATH, type BtwStreamEvent, type BtwStreamRequest } from '../protocol.ts'

interface DshTransportGlobal {
  __DSH_TRANSPORT__?: {
    fetch?: typeof fetch
  }
}

function getTransportFetch(): typeof fetch {
  const hook = (globalThis as unknown as DshTransportGlobal).__DSH_TRANSPORT__?.fetch
  if (typeof hook === 'function') return hook
  return globalThis.fetch.bind(globalThis)
}

/**
 * Parse incremental SSE text buffer into complete `BtwStreamEvent` frames plus
 * any trailing incomplete buffer.
 */
export function consumeSseChunk(
  pending: string,
  chunkText: string,
): { readonly events: BtwStreamEvent[]; readonly remainder: string } {
  const combined = (pending + chunkText).replace(/\r\n/g, '\n')
  const blocks = combined.split('\n\n')
  const remainder = blocks.pop() ?? ''
  const events: BtwStreamEvent[] = []

  for (const block of blocks) {
    const dataLines: string[] = []
    for (const line of block.split('\n')) {
      if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart())
      }
    }
    if (dataLines.length === 0) continue
    const payload = dataLines.join('\n')
    try {
      const parsed = JSON.parse(payload) as BtwStreamEvent
      if (parsed && typeof parsed === 'object' && 'type' in parsed) {
        events.push(parsed)
      }
    } catch {
      // Ignore malformed SSE frames.
    }
  }

  return { events, remainder }
}

/**
 * Stream a BTW request over SSE, invoking `onEvent` as chunks arrive.
 */
export async function fetchBtwStream(
  request: BtwStreamRequest,
  onEvent: (event: BtwStreamEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const doFetch = getTransportFetch()
  const response = await doFetch(BTW_STREAM_PATH, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'text/event-stream',
    },
    credentials: 'same-origin',
    body: JSON.stringify(request),
    signal,
  })

  if (!response.ok) {
    let message = `HTTP ${response.status}`
    try {
      const json = (await response.clone().json()) as { error?: string }
      if (typeof json.error === 'string' && json.error.length > 0) {
        message = json.error
      }
    } catch {
      try {
        const text = await response.text()
        if (text.trim().length > 0) message = text.trim()
      } catch {
        // Ignore unreadable error body.
      }
    }
    throw new Error(message)
  }

  if (!response.body) {
    throw new Error('Response stream unavailable.')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let remainder = ''

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      if (value) {
        const text = decoder.decode(value, { stream: true })
        const consumed = consumeSseChunk(remainder, text)
        remainder = consumed.remainder
        for (const event of consumed.events) {
          onEvent(event)
          if (event.type === 'done' || event.type === 'error') return
        }
      }
    }

    const tail = decoder.decode()
    if (tail.length > 0 || remainder.trim().length > 0) {
      const consumed = consumeSseChunk(remainder, `${tail}\n\n`)
      for (const event of consumed.events) {
        onEvent(event)
      }
    }
  } finally {
    try {
      await reader.cancel()
    } catch {
      // Reader already closed.
    }
  }
}
