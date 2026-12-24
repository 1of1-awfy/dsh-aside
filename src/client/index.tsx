/**
 * dsh-aside, Browser (Web UI) half.
 *
 * Mounts:
 * 1. Locale dictionaries (`inlineBtw`, zh + en) & scoped theme-aware CSS.
 * 2. `conversation.input.overlay` — selection toolbar and quick questions,
 *    `⌘J` / `Ctrl+J` shortcut, single draggable BTW floating card, and composer draft bridge.
 * 3. `conversation.session.header.utilities` — compact BTW quick-toggle button with badge.
 * 4. `/btw` command decoration (`ctx.commandUi.decorate`) — bare `/btw` reveals the sole BTW surface.
 * 5. Single native Right Sidebar tab (`ctx.sidebarRightTabs` without `multiple`,
 *    `sidebar.right.pane.tab`, and live `sidebar.right.pane.tab.title`), strictly mutually
 *    exclusive with the floating card.
 *
 * @module dsh-aside/client
 */

import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-commands/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type { TabId } from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots'
import { SparkleIcon } from './icons.tsx'
import {
  BTW_SIDEBAR_TAB_ID,
  BTW_SIDEBAR_TAB_KIND,
  PLUGIN_NAME,
} from '../protocol.ts'
import {
  LOCALE_NS,
  en,
  fallbackTranslate,
  zh,
  type InlineBtwLocaleKey,
} from './locales.ts'
import { installStyles } from './styles.ts'
import { BtwSessionStore } from './store.ts'
import { BtwOverlayHost } from './BtwOverlayHost.tsx'
import { BtwHeaderButton } from './BtwHeaderButton.tsx'
import { BtwSidebarTab, BtwSidebarTabTitle } from './BtwSidebarTab.tsx'

export const name = PLUGIN_NAME

export const inject = ['slots']

function SidebarGuideGlyph({ size, className }: { size?: number; className?: string }) {
  return <SparkleIcon size={size ?? 16} className={className} />
}

export function apply(ctx: Context): void {
  ctx.effect(() => installStyles(), 'dsh-aside: styles')

  ctx.inject(['locale'], (localeCtx) => {
    localeCtx.effect(
      () => localeCtx.locale.register(LOCALE_NS, { zh, en }),
      'dsh-aside: locales',
    )
  })

  let openSidebarFn: (() => void) | null = null
  let closeSidebarFn: ((tabId: string) => void) | null = null

  const stores = new Map<string, BtwSessionStore>()
  const storeFor = (sessionId: string): BtwSessionStore => {
    let store = stores.get(sessionId)
    if (store === undefined) {
      store = new BtwSessionStore({
        sessionId,
        canPinSidebar: () => openSidebarFn !== null,
        openSidebarTab: () => {
          openSidebarFn?.()
        },
        closeSidebarTab: (tabId) => {
          closeSidebarFn?.(tabId)
        },
      })
      stores.set(sessionId, store)
    }
    return store
  }

  ctx.effect(
    () => () => {
      for (const store of stores.values()) {
        store.dispose()
      }
      stores.clear()
    },
    'dsh-aside: session stores',
  )

  ctx.slots.inject('conversation.input.overlay', () =>
    ctx.slots.register(
      {
        name: 'conversation.input.overlay',
        id: 'dsh-aside-overlay',
        order: 20,
        locale: LOCALE_NS,
        inject: (sessionId) => ({ store: storeFor(String(sessionId)) }),
      },
      BtwOverlayHost,
    ),
  )

  ctx.slots.inject('conversation.session.header.utilities', () =>
    ctx.slots.register(
      {
        name: 'conversation.session.header.utilities',
        id: 'dsh-aside-trigger',
        order: 40,
        locale: LOCALE_NS,
        inject: (sessionId) => ({ store: storeFor(String(sessionId)) }),
      },
      BtwHeaderButton,
    ),
  )

  ctx.inject(['commandUi'], (cmdCtx) => {
    cmdCtx.effect(
      () =>
        cmdCtx.commandUi.decorate({
          name: 'btw',
          available: () => true,
          ui: {
            kind: 'action',
            run: (session) => {
              storeFor(String(session.sessionId)).open(null)
            },
          },
        }),
      'dsh-aside: /btw decoration',
    )
  })

  // Register a single-instance Right Sidebar tab type (omitting `multiple` keeps
  // strictly at most ONE BTW tab in the sidebar per session).
  ctx.inject(['sidebarRight', 'sidebarRightTabs'], (sbCtx) => {
    const translate = (key: InlineBtwLocaleKey): string => {
      const locale = ctx.get('locale')
      if (locale) {
        return locale.bind(LOCALE_NS)(key)
      }
      return fallbackTranslate(key)
    }

    sbCtx.effect(() => {
      openSidebarFn = () => {
        try {
          sbCtx.sidebarRight.openTab(BTW_SIDEBAR_TAB_KIND)
        } catch {
          // Sidebar surface may not be mounted yet.
        }
      }
      closeSidebarFn = (tabId) => {
        try {
          sbCtx.sidebarRight.close(tabId as TabId)
        } catch {
          // Sidebar surface or tab may already be closed.
        }
      }
      return () => {
        openSidebarFn = null
        closeSidebarFn = null
      }
    }, 'dsh-aside: sidebar controller bridge')

    if (typeof sbCtx.sidebarRight.registerCloseHandler === 'function') {
      sbCtx.effect(
        () =>
          sbCtx.sidebarRight.registerCloseHandler(BTW_SIDEBAR_TAB_KIND, (sid, tab) => {
            stores.get(String(sid))?.onSidebarTabClosed(String(tab.id))
          }),
        'dsh-aside: sidebar close sync',
      )
    }

    sbCtx.effect(
      () =>
        sbCtx.sidebarRightTabs.register({
          id: BTW_SIDEBAR_TAB_ID,
          kind: BTW_SIDEBAR_TAB_KIND,
          keepMounted: true,
          priority: 'extension',
          title: () => translate('sidebar.tabTitle'),
          guide: [
            {
              id: 'btw-main',
              order: 25,
              title: () => translate('sidebar.guideTitle'),
              description: () => translate('sidebar.guideDesc'),
              icon: SidebarGuideGlyph,
            },
          ],
        }),
      'dsh-aside: sidebar tab type',
    )

    sbCtx.effect(
      () =>
        sbCtx.slots.inject('sidebar.right.pane.tab', () =>
          sbCtx.slots.register(
            {
              name: 'sidebar.right.pane.tab',
              key: BTW_SIDEBAR_TAB_ID,
              locale: LOCALE_NS,
              inject: (sessionId) => ({ store: storeFor(String(sessionId)) }),
            },
            BtwSidebarTab,
          ),
        ),
      'dsh-aside: sidebar tab body',
    )

    sbCtx.effect(
      () =>
        sbCtx.slots.inject('sidebar.right.pane.tab.title', () =>
          sbCtx.slots.register(
            {
              name: 'sidebar.right.pane.tab.title',
              key: BTW_SIDEBAR_TAB_ID,
              locale: LOCALE_NS,
              inject: (sessionId) => ({ store: storeFor(String(sessionId)) }),
            },
            BtwSidebarTabTitle,
          ),
        ),
      'dsh-aside: sidebar tab title',
    )
  })
}
