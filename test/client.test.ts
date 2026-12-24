// @vitest-environment jsdom

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({
  MarkdownText: ({ text }: { text: string }) => createElement('div', { 'data-md': 'true' }, text),
  writeClipboard: vi.fn(async () => true),
}))

import { MAX_SELECTIONS, encodeSseEvent, type BtwStreamEvent } from '../src/protocol.ts'
import {
  clampCardPosition,
  computeCapsulePosition,
  computeFloatingCardPosition,
  extractChatSelection,
} from '../src/client/selection.ts'
import {
  BtwSessionStore,
  formatDraftInsertion,
  formatMainQuoteInsertion,
} from '../src/client/store.ts'
import { zh, formatMessage, type InlineBtwLocaleKey } from '../src/client/locales.ts'
import { SelectionCapsule } from '../src/client/SelectionCapsule.tsx'
import { QuickActions } from '../src/client/QuickActions.tsx'
import { BtwFloatingCard } from '../src/client/BtwFloatingCard.tsx'
import { BtwSidebarTab, BtwSidebarTabTitle } from '../src/client/BtwSidebarTab.tsx'

const tZh = (key: InlineBtwLocaleKey, params?: Record<string, string | number>) =>
  formatMessage(zh[key], params)

function createSseResponse(events: readonly BtwStreamEvent[]): Response {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const ev of events) {
        controller.enqueue(encoder.encode(encodeSseEvent(ev)))
      }
      controller.close()
    },
  })
  return new Response(stream, {
    status: 200,
    headers: { 'content-type': 'text/event-stream' },
  })
}

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('Selection extraction & geometry helpers', () => {
  it('computes viewport-clamped capsule and floating card coordinates', () => {
    const capsuleNearTop = computeCapsulePosition(
      { top: 12, left: 20, bottom: 32, right: 120, width: 100, height: 20 },
      { width: 186, height: 38 },
      { width: 1000, height: 800 },
    )
    expect(capsuleNearTop.y).toBe(40)
    expect(capsuleNearTop.x).toBeGreaterThanOrEqual(10)

    const cardDocked = computeFloatingCardPosition(
      null,
      { width: 468, height: 440 },
      { width: 1280, height: 800 },
    )
    expect(cardDocked.x).toBe(1280 - 468 - 24)

    const clamped = clampCardPosition(
      { x: -999, y: -50 },
      { width: 468, height: 440 },
      { width: 1280, height: 800 },
    )
    expect(clamped.y).toBe(8)
    expect(clamped.x).toBe(8)
  })

  it('ignores selections inside composer or BTW overlay and accepts transcript selections', () => {
    document.body.innerHTML = `
      <div data-conversation-scroll>
        <div data-chat-flow>
          <p id="msg">DeepSeek Harness uses Cordis for reversible plugin composition.</p>
        </div>
      </div>
      <div data-composer-card>
        <p id="draft">Draft text inside composer</p>
      </div>
    `

    const msgNode = document.getElementById('msg')!.firstChild!
    const range = document.createRange()
    range.setStart(msgNode, 0)
    range.setEnd(msgNode, 16)
    range.getBoundingClientRect = () =>
      ({ top: 100, left: 80, bottom: 120, right: 200, width: 120, height: 20 }) as DOMRect

    const sel = window.getSelection()!
    sel.removeAllRanges()
    sel.addRange(range)

    const extracted = extractChatSelection(window)
    expect(extracted?.text).toBe('DeepSeek Harness')
    expect(extracted?.context).toContain('reversible plugin composition')

    const draftNode = document.getElementById('draft')!.firstChild!
    const draftRange = document.createRange()
    draftRange.setStart(draftNode, 0)
    draftRange.setEnd(draftNode, 10)
    draftRange.getBoundingClientRect = () =>
      ({ top: 500, left: 80, bottom: 520, right: 200, width: 120, height: 20 }) as DOMRect
    sel.removeAllRanges()
    sel.addRange(draftRange)
    expect(extractChatSelection(window)).toBeNull()
  })
})

describe('Single BTW conversation store & mutual exclusion', () => {
  it('stacks multiple "追问" quotes (with dedupe & max limit) and sends them with follow-up history', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as {
        question: string
        selections?: Array<{ text: string }>
        history?: unknown[]
      }
      const reply = body.history?.length ? '补充分析了新引用。' : '已对比 #1 和 #2。'
      return createSseResponse([
        { type: 'meta', provider: 'deepseek', model: 'deepseek-v4' },
        { type: 'text-delta', text: reply },
        { type: 'done', finishKind: 'stop' },
      ])
    })

    const store = new BtwSessionStore({ sessionId: 'sess-single' })
    expect(store.getSnapshot().mode).toBe('closed')

    const r1 = store.addQuoteToBtw({ text: 'WeakMap' }, null)
    expect(r1).toEqual({ status: 'added', count: 1 })
    expect(store.getSnapshot().mode).toBe('floating')

    // Duplicate quote is rejected cleanly without duplicating pendingQuotes.
    const dup = store.addQuoteToBtw({ text: 'WeakMap' }, null)
    expect(dup).toEqual({ status: 'duplicate', count: 1 })

    const r2 = store.addQuoteToBtw({ text: 'Map' }, null)
    expect(r2).toEqual({ status: 'added', count: 2 })
    expect(store.getSnapshot().pendingQuotes.map((q) => q.text)).toEqual(['WeakMap', 'Map'])

    store.submitQuestion('对比 #1 和 #2')
    await vi.waitFor(() => {
      expect(store.getSnapshot().turns[0]?.status).toBe('done')
    })

    const firstBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)) as {
      selections: Array<{ text: string }>
    }
    expect(firstBody.selections.map((s) => s.text)).toEqual(['WeakMap', 'Map'])
    expect(store.getSnapshot().pendingQuotes).toHaveLength(0)

    // Mid-conversation highlight attaches to the next turn.
    const r3 = store.addQuoteToBtw({ text: 'FinalizationRegistry' }, null)
    expect(r3).toEqual({ status: 'added', count: 1 })

    store.submitQuestion('它和上面两个怎么配合？')
    await vi.waitFor(() => {
      expect(store.getSnapshot().turns[1]?.status).toBe('done')
    })

    const secondBody = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)) as {
      selections: Array<{ text: string }>
      history: Array<{ role: string; text: string; quotes?: string[] }>
    }
    expect(secondBody.selections.map((s) => s.text)).toEqual(['FinalizationRegistry'])
    expect(secondBody.history[0]?.quotes).toEqual(['WeakMap', 'Map'])

    // Enforce MAX_SELECTIONS cap cleanly.
    for (let i = 0; i < MAX_SELECTIONS; i++) {
      expect(store.addQuoteToBtw({ text: `item-${i}` }, null).status).toBe('added')
    }
    expect(store.addQuoteToBtw({ text: 'overflow' }, null)).toEqual({
      status: 'limit',
      count: MAX_SELECTIONS,
    })

    // Reset clears turns and pending quotes while keeping current window open.
    store.resetConversation()
    expect(store.getSnapshot().mode).toBe('floating')
    expect(store.getSnapshot().turns).toHaveLength(0)
    expect(store.getSnapshot().pendingQuotes).toHaveLength(0)

    store.dispose()
  })

  it('quotes highlighted text directly into main composer ("引用") without opening BTW', () => {
    let mainDraft = ''
    const focusSpy = vi.fn()
    const store = new BtwSessionStore({ sessionId: 'sess-quote-main' })
    store.setComposerBridge({
      getDraft: () => mainDraft,
      setDraft: (next) => {
        mainDraft = next
      },
      focus: focusSpy,
    })

    const ok1 = store.quoteToMainComposer('第一行\n第二行', '已引用到主对话框')
    expect(ok1).toBe(true)
    expect(store.getSnapshot().mode).toBe('closed')
    expect(mainDraft).toBe('> 第一行\n> 第二行\n\n')
    expect(focusSpy).toHaveBeenCalledTimes(1)

    const ok2 = store.quoteToMainComposer('补充段落', '已引用到主对话框')
    expect(ok2).toBe(true)
    expect(store.getSnapshot().mode).toBe('closed')
    expect(mainDraft).toBe('> 第一行\n> 第二行\n\n> 补充段落\n\n')

    expect(formatMainQuoteInsertion('', '单行')).toBe('> 单行\n\n')
    expect(formatDraftInsertion('', '核心结论')).toBe('核心结论')
    expect(formatDraftInsertion('已有草稿', '对比结论', ['第一处', '第二处'])).toBe(
      '已有草稿\n\n> [#1] 第一处\n> [#2] 第二处\n\n对比结论',
    )

    store.dispose()
  })

  it('enforces strict floating <-> Right Sidebar mutual exclusion', () => {
    let openCount = 0
    const closedTabs: string[] = []
    const store = new BtwSessionStore({
      sessionId: 'sess-mutex',
      canPinSidebar: () => true,
      openSidebarTab: () => {
        openCount += 1
        store.onSidebarTabMounted('sb-tab-only')
      },
      closeSidebarTab: (tabId) => {
        closedTabs.push(tabId)
        store.onSidebarTabClosed(tabId)
      },
    })

    // 1. Open floating via "追问".
    store.addQuoteToBtw({ text: 'InstancedMesh' }, null)
    expect(store.getSnapshot().mode).toBe('floating')

    // 2. Pin to Right Sidebar -> floating closes, single sidebar tab opens.
    store.pinToSidebar()
    expect(store.getSnapshot().mode).toBe('sidebar')
    expect(openCount).toBe(1)

    // 3. Highlighting again while docked stays in sidebar (never spawns a floating card).
    store.addQuoteToBtw({ text: 'draw calls' }, null)
    expect(store.getSnapshot().mode).toBe('sidebar')
    expect(store.getSnapshot().pendingQuotes.map((q) => q.text)).toEqual([
      'InstancedMesh',
      'draw calls',
    ])
    expect(openCount).toBe(2)

    // 4. Pop out to floating -> closes sidebar tab & opens floating (no accidental close).
    store.popOutToFloating()
    expect(store.getSnapshot().mode).toBe('floating')
    expect(closedTabs).toEqual(['sb-tab-only'])

    // 5. Mounting sidebar tab externally (e.g. from Guide) closes floating immediately.
    store.onSidebarTabMounted('sb-tab-2')
    expect(store.getSnapshot().mode).toBe('sidebar')

    // 6. Header toggle while docked closes sidebar tab and transitions to 'closed'.
    store.toggle(null)
    expect(store.getSnapshot().mode).toBe('closed')
    expect(closedTabs).toEqual(['sb-tab-only', 'sb-tab-2'])

    store.dispose()
  })
})

describe('Client UI component rendering', () => {
  it('keeps the core selection actions ("追问" & "引用") usable without quick actions', async () => {
    const onAskBtw = vi.fn()
    const onQuoteToMain = vi.fn()
    const selection = {
      text: 'Cordis',
      rect: { top: 120, left: 100, bottom: 140, right: 180, width: 80, height: 20 },
    }

    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)

    await act(async () => {
      root.render(
        createElement(SelectionCapsule, {
          selection,
          pendingCount: 2,
          t: tZh,
          onAskBtw,
          onQuoteToMain,
        }),
      )
    })

    const capsule = document.querySelector('[data-dsh-btw-root="capsule"]')!
    const buttons = Array.from(capsule.querySelectorAll('button'))
    expect(buttons).toHaveLength(2)
    expect(buttons[0]?.textContent).toContain('追问')
    expect(buttons[0]?.textContent).toContain('2')
    expect(buttons[1]?.textContent).toContain('引用')

    await act(async () => {
      buttons[0]?.click()
      buttons[1]?.click()
    })
    expect(onAskBtw).toHaveBeenCalledWith(selection)
    expect(onQuoteToMain).toHaveBeenCalledWith(selection)

    await act(async () => {
      root.unmount()
    })
  })

  it.each(['explain', 'example', 'deep-dive', 'compare', 'connect'] as const)(
    'sends %s from the selection toolbar without sending the draft or surrounding text',
    async (preset) => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(createSseResponse([
        { type: 'text-delta', text: 'ok' }, { type: 'done', finishKind: 'stop' },
      ]))
      const store = new BtwSessionStore({ sessionId: 'quick' })
      store.setScope('selection')
      store.setQuestionDraft('unfinished')
      const multi = preset === 'compare' || preset === 'connect'
      if (multi) store.addQuoteToBtw({ text: 'A', context: 'PRIVATE' })
      const selection = {
        text: 'B', context: 'PRIVATE',
        rect: { top: 120, left: 100, bottom: 140, right: 180, width: 80, height: 20 },
      }
      const host = document.createElement('div')
      const root = createRoot(host)
      const onSubmit = vi.fn()
      await act(async () => {
        root.render(createElement(QuickActions, { selection, store, t: tZh, onSubmit }))
      })
      const buttons = Array.from(host.querySelectorAll('button'))
      expect(buttons.map((b) => b.textContent)).toEqual(
        multi ? ['对比', '分析关联'] : ['解释', '举例', '深入分析'],
      )
      expect(fetchMock).not.toHaveBeenCalled()
      await act(async () => {
        buttons.find((b) => b.textContent === zh[`quick.${preset}`])!.click()
      })
      expect(onSubmit).toHaveBeenCalledTimes(1)
      expect(fetchMock).toHaveBeenCalledTimes(1)
      const body = String(fetchMock.mock.calls[0]?.[1]?.body)
      expect(body).not.toMatch(/PRIVATE|unfinished/)
      expect(JSON.parse(body)).toMatchObject({
        preset, scope: 'selection', question: zh[`question.${preset}`],
        selections: multi ? [{ text: 'A' }, { text: 'B' }] : [{ text: 'B' }],
      })
      expect(store.getSnapshot()).toMatchObject({
        mode: 'floating', pendingQuotes: [], questionDraft: 'unfinished',
        turns: [{ preset, status: 'done' }],
      })
      await act(async () => root.unmount())
      store.dispose()
    },
  )

  it('renders BtwSidebarTab + BtwSidebarTabTitle with zero-arg useTabInfo() and mutually excludes BtwFloatingCard', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createSseResponse([
        { type: 'meta', provider: 'deepseek', model: 'deepseek-v4' },
        { type: 'text-delta', text: 'InstancedMesh 合并了绘制调用。' },
        { type: 'done', finishKind: 'stop' },
      ]),
    )

    const store = new BtwSessionStore({
      sessionId: 'sess-render',
      canPinSidebar: () => true,
    })
    store.addQuoteToBtw({ text: 'InstancedMesh' }, null)
    store.submitQuestion('解释 InstancedMesh')

    await vi.waitFor(() => {
      expect(store.getSnapshot().turns[0]?.status).toBe('done')
    })

    const controller = new AbortController()
    const closeTabSpy = vi.fn(() => controller.abort())
    const tabInfo = {
      sidebar: { expanded: true, fullscreen: false },
      panel: { id: 'pane-1' as never, isFloating: false },
      tab: {
        id: 'tab-real-1' as never,
        kind: 'btw',
        contentId: 'dsh-page://btw',
        title: 'BTW 追问',
        visible: true,
        navigation: {
          address: 'dsh-page://btw',
          params: undefined,
          revision: 1,
        },
        signal: controller.signal,
        actions: {
          bindCommands: () => () => {},
          openResource: () => {},
          openTab: () => {},
          close: closeTabSpy,
        },
      },
    }
    const useTabInfo = () => tabInfo

    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)

    await act(async () => {
      root.render(
        createElement('div', null, [
          createElement(BtwFloatingCard, { key: 'float', store, t: tZh }),
          createElement(BtwSidebarTabTitle, { key: 'title', useTabInfo, store, t: tZh } as never),
          createElement(BtwSidebarTab, { key: 'body', useTabInfo, store, t: tZh } as never),
        ]),
      )
    })

    // Mounting BtwSidebarTab automatically switches mode to 'sidebar' so floating card does not render.
    expect(store.getSnapshot().mode).toBe('sidebar')
    expect(document.querySelector('[data-dsh-btw-root="card"]')).toBeNull()
    expect(host.textContent).toContain('BTW 追问')
    expect(host.textContent).toContain('InstancedMesh')
    expect(host.textContent).toContain('解释 InstancedMesh')
    expect(host.textContent).toContain('InstancedMesh 合并了绘制调用。')

    // Clicking "浮窗打开" closes the sidebar tab and opens the floating card instead.
    const popOutBtn = host.querySelector<HTMLButtonElement>('button[aria-label="浮窗打开"]')
    expect(popOutBtn).not.toBeNull()
    await act(async () => {
      popOutBtn!.click()
    })
    expect(closeTabSpy).toHaveBeenCalledTimes(1)
    expect(store.getSnapshot().mode).toBe('floating')
    expect(document.querySelector('[data-dsh-btw-root="card"]')).not.toBeNull()

    await act(async () => {
      root.unmount()
    })
    store.dispose()
  })
})

describe('Built client bundle contract (window.__ModuleLoader__.load)', () => {
  it('registers dsh-aside factory exporting name, inject, and apply', () => {
    const bundlePath = resolve(process.cwd(), 'lib/client.js')
    const source = readFileSync(bundlePath, 'utf8')

    let registered: {
      id: string
      factory: (req: (id: string) => unknown) => Record<string, unknown>
    } | null = null
    const mockLoader = {
      load(entry: {
        id: string
        factory: (req: (id: string) => unknown) => Record<string, unknown>
      }) {
        registered = entry
      },
    }

    const run = new Function('window', source)
    run({ __ModuleLoader__: mockLoader })

    expect(registered).not.toBeNull()
    expect(registered!.id).toBe('dsh-aside')

    const exportsObj = registered!.factory((id) => {
      if (
        id === 'react' ||
        id === 'react-dom' ||
        id === 'react/jsx-runtime' ||
        id === '@deepseek-ai/dsh-client-ui-primitives'
      ) {
        return {}
      }
      throw new Error(`Unexpected external module required by client bundle: ${id}`)
    })

    expect(exportsObj['name']).toBe('dsh-aside')
    expect(exportsObj['inject']).toEqual(['slots'])
    expect(typeof exportsObj['apply']).toBe('function')
  })
})
