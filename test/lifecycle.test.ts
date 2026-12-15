// @vitest-environment jsdom
import { it, expect, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { apply } from '../src/client/index.tsx'

vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({
  MarkdownText: () => null,
  writeClipboard: vi.fn(),
}))

it('A04 A05 client unregisters slots, listeners, controllers and styles three times', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const registry = new Map<string, any>()
  const clean: Function[] = []
  function register(id: string, value: any) {
    if (registry.has(id)) throw Error('duplicate ' + id)
    registry.set(id, value)
    return () => registry.delete(id)
  }
  const ctx: any = {
    effect: (fn: Function) => clean.push(fn()),
    inject: (_: string[], fn: Function) => fn(ctx),
    slots: {
      inject: (_: string, fn: Function) => {
        const off = fn()
        clean.push(off)
        return off
      },
      register: (spec: any, component: any) => register(spec.name, { spec, component }),
    },
    commandUi: { decorate: (spec: any) => register('command', spec) },
    sidebarRight: {
      registerCloseHandler: () => register('close', true),
      openTab: vi.fn(),
      close: vi.fn(),
    },
    sidebarRightTabs: { register: () => register('tab', true) },
    locale: { register: () => register('locale', true) },
  }
  const windows = vi.spyOn(window, 'removeEventListener')
  const docs = vi.spyOn(document, 'removeEventListener')
  const request = vi.spyOn(globalThis, 'fetch').mockImplementation(
    async (_, opts) =>
      new Promise((_, reject) => {
        opts?.signal?.addEventListener('abort', () => reject(new Error('aborted')))
      }),
  )
  const count = () => document.querySelectorAll('style[data-plugin="dsh-aside"]').length
  try {
    for (let round = 0; round < 3; round++) {
      apply(ctx)
      expect(registry.size).toBe(8)
      expect(count()).toBe(1)
      const { spec, component } = registry.get('conversation.input.overlay')
      const { store } = spec.inject('A')
      expect(registry.get('sidebar.right.pane.tab').spec.inject('A').store).toBe(store)
      const root = createRoot(document.createElement('div'))
      act(() => root.render(createElement(component, { store, inputActions: {}, useInput: () => '' })))
      windows.mockClear()
      docs.mockClear()
      act(() => root.unmount())
      expect(windows.mock.calls.map((c) => c[0])).toEqual(expect.arrayContaining(['scroll', 'keydown']))
      expect(docs.mock.calls.map((c) => c[0])).toEqual(
        expect.arrayContaining(['keyup', 'mouseup', 'mousedown', 'selectionchange']),
      )
      registry.get('command').ui.run({ sessionId: 'A' })
      expect(store.getSnapshot().mode).toBe('floating')
      store.submitQuestion('in flight')
      const signal = request.mock.calls.at(-1)?.[1]?.signal
      expect(signal?.aborted).toBe(false)
      for (const dispose of clean.splice(0).reverse()) dispose?.()
      expect(signal?.aborted).toBe(true)
      expect(registry.size).toBe(0)
      expect(count()).toBe(0)
    }
  } finally {
    vi.restoreAllMocks()
  }
})
