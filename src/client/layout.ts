import type { Point2D } from './selection.ts'

export interface Size { width: number; height: number }
export interface Layout {
  position?: Point2D
  size?: Size
  sidebar?: boolean
}

const key = 'dsh-aside.layout.v1'

// Keep preferences separate from per-session content. Reads and writes may be
// denied in embedded WebViews or private browsing contexts.
export function readLayout(): Layout {
  try {
    const { position, size, sidebar } = JSON.parse(window.localStorage.getItem(key) ?? '{}')
    const result: Layout = {}
    if (Number.isFinite(position?.x) && Number.isFinite(position?.y)) {
      result.position = { x: position.x, y: position.y }
    }
    if (Number.isFinite(size?.width) && Number.isFinite(size?.height)) {
      result.size = { width: size.width, height: size.height }
    }
    if (sidebar === true) result.sidebar = true
    return result
  } catch {
    return {}
  }
}

export function saveLayout(layout: Layout): void {
  try {
    const { position, size, sidebar } = layout
    if (!position && !size && !sidebar) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, JSON.stringify({ position, size, sidebar }))
  } catch {
    // The active session can still be resized and moved.
  }
}

export const compactView = (vp: Size) => vp.width <= 680 || vp.height <= 540

export function fitSize(size: Size, vp: Size): Size {
  return {
    width: Math.min(Math.max(340, Math.round(size.width)), vp.width - 16),
    height: Math.min(Math.max(320, Math.round(size.height)), vp.height - 16),
  }
}
