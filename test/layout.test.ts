// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { BtwSessionStore } from '../src/client/store.ts'
import { compactView, fitSize, readLayout, saveLayout } from '../src/client/layout.ts'
import { clampCardPosition, computeFloatingCardPosition } from '../src/client/selection.ts'
import { en, zh } from '../src/client/locales.ts'

const vp = { width: 1360, height: 850 }
const size = { width: 468, height: 480 }
const key = 'dsh-aside.layout.v1'
afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

it('L1 protects both lines on either side, including the original DSH coordinates', () => {
  for (const left of [470, 1040]) {
    const a = { left, right: left + 85, top: 316, bottom: 340, height: 24, width: 85 }
    const { x } = computeFloatingCardPosition(a, size, vp)
    if (left === 470) expect(x - a.right).toBeGreaterThanOrEqual(12)
    else expect(a.left - x - size.width).toBeGreaterThanOrEqual(12)
    for (const top of [316, 356]) {
      const p = computeFloatingCardPosition({ ...a, top, bottom: top + 24 }, size, vp)
      expect(p.x).toBe(x)
    }
  }
  const wide = { left: 80, right: 1280, width: 1200, top: 700, bottom: 720, height: 20 }
  expect(computeFloatingCardPosition(wide, size, vp).y + size.height).toBeLessThan(wide.top)
})

it('L2 L3 all four edges and both size limits stay inside the viewport', () => {
  for (const x of [-999, 9999]) for (const y of [-999, 9999]) {
    const p = clampCardPosition({ x, y }, size, vp)
    expect(p.x).toBe(x < 0 ? 8 : vp.width - 8 - size.width)
    expect(p.y).toBe(y < 0 ? 8 : vp.height - 8 - size.height)
  }
  expect(fitSize({width: 10, height: 10}, vp)).toEqual({width: 340, height: 320})
  expect(fitSize({width: 2000, height: 2400}, vp)).toEqual({width: 1344, height: 834})
  expect(compactView({width: 580, height: 510})).toBe(true)
  expect(compactView({width: 390, height: 844})).toBe(true)
})

it('S4 U1 U2 keeps drafts session-local and restores only layout across instances', () => {
  const open = vi.fn()
  const deps = { sessionId: 'A', openSidebarTab: open, canPinSidebar: () => true }
  const a = new BtwSessionStore(deps)
  a.addQuoteToBtw({text: 'private excerpt'})
  a.setQuestionDraft('private question')
  a.setLayout({size, position:{x:100,y:90}})
  a.closeFloating()
  a.open()
  expect(a.getSnapshot().questionDraft).toBe('private question')
  expect(a.getSnapshot().pendingQuotes).toHaveLength(1)
  a.pinToSidebar()
  a.onSidebarTabMounted('x')
  a.onSidebarTabClosed('x')
  a.open()
  expect(open).toHaveBeenCalledTimes(2)
  const b = new BtwSessionStore({...deps,sessionId:'B'})
  b.open()
  expect(b.getSnapshot()).toMatchObject({questionDraft:'', pendingQuotes:[], mode:'sidebar'})
  expect(JSON.parse(localStorage.getItem(key)!)).toEqual({size, position:{x:100,y:90}, sidebar:true})
  const fallback = new BtwSessionStore({sessionId:'C'})
  fallback.open()
  expect(fallback.getSnapshot().mode).toBe('floating')
  b.popOutToFloating()
  b.closeFloating()
  b.open()
  expect(b.getSnapshot().mode).toBe('floating')
  a.resetConversation()
  expect(a.getSnapshot()).toMatchObject({questionDraft:'', pendingQuotes:[]})
  a.dispose()
  b.dispose()
  fallback.dispose()
})

it('E4 malformed, out-of-range and forbidden storage remain usable', () => {
  for (const bad of ['{','null','{"size":{"width":1}}','{"position":{"x":"4","y":2}}']) {
    localStorage.setItem(key,bad)
    expect(readLayout()).toEqual({})
  }
  localStorage.setItem(key, '{"size":{"width":99999,"height":-23,"extra":"discard"},"foo":1}')
  expect(readLayout()).toEqual({size:{width:99999,height:-23}})
  expect(fitSize(readLayout().size!, vp)).toEqual({width:1344,height:320})
  saveLayout({})
  expect(localStorage.getItem(key)).toBeNull()
  vi.spyOn(window,'localStorage','get').mockImplementation(()=>{throw Error('denied')})
  const store = new BtwSessionStore({sessionId:'blocked'})
  store.open()
  store.setLayout({size})
  expect(store.getSnapshot().layout.size).toEqual(size)
  store.dispose()
})

it('U5 bilingual layout actions have distinct labels', () => {
  for (const name of ['action.resize','action.minimize','action.restore','action.autoLayout'] as const) {
    expect(zh[name]).toMatch(/[一-龥]/)
    expect(en[name]).toMatch(/[a-z]/)
  }
})
