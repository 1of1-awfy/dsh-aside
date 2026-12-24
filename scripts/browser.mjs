// Exercise the actual shipped bundle with synthetic slots and a deterministic SSE transport.
import { askFrom, checkLayout, checkQuickActions } from './layout-checks.mjs'
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' },
)
await mkdir('artifacts', { recursive: true })
try {
  for (let round = 1; round <= 3; round++) {
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 } })
    const errors = []
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message)
    })
    page.setDefaultTimeout(5000)
    await page.route('http://fixture.test/**', route => route.fulfill({ body: '<!doctype html>', contentType: 'text/html' }))
    const reload = async () => {
      await page.goto("http://fixture.test/")
      await page.setContent(`<!doctype html><html lang="zh"><style>
        body{font:16px system-ui;padding:36px;color:#172554}
        textarea{width:360px}
        #side{position:fixed;right:10px;top:54px;width:420px;height:570px}
        #header{position:fixed;right:10px;top:8px}
        [data-chat-flow]{max-width:400px}
      </style><main data-chat-flow><p>UNSELECTED <b>retryLimit = 3</b></p><p><b>retryLimit = 5</b></p>${Array.from({length:7},(_,i)=>`<p><b>extra line ${i}</b></p>`).join("")}</main>
      <div data-composer-card><textarea>Draft</textarea></div>
      <div id="overlay"></div><div id="side"></div><div id="header"></div></html>`)
      for (const path of [
        'node_modules/react/umd/react.production.min.js',
        'node_modules/react-dom/umd/react-dom.production.min.js',
      ]) {
        await page.addScriptTag({ path })
      }
      await page.evaluate(() => {
        window.__ModuleLoader__ = {
          load: (entry) => {
            window.entry = entry
          },
        }
      })
      await page.addScriptTag({ path: 'lib/client.js' })
      await page.evaluate(() => {
        const h = React.createElement
        const jsx = (type, props, key) => h(type, key == null ? props : { ...props, key })
        const external = {
          react: React,
          'react-dom': ReactDOM,
          'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: React.Fragment },
          '@deepseek-ai/dsh-client-ui-primitives': {
            MarkdownText: ({ text }) => h('output', null, text),
            writeClipboard: async (value) => {
              window.copied = value
              return true
            },
          },
        }
        const plugin = window.entry.factory((id) => external[id])
        const slots = {},
          cleanup = []
        const draft = document.querySelector('textarea')
        const side = ReactDOM.createRoot(document.querySelector('#side'))
        let lang, controller
        const mount = (name, root, extra) => {
          const [spec, component] = slots[name]
          root.render(h(component, { ...spec.inject('A'), t: (k) => lang[k], ...extra }))
        }
        const ctx = {
          locale: {
            register: (_, langs) => {
              lang = langs.zh
            },
            bind: () => (k) => lang[k],
          },
          slots: {
            inject: (_, fn) => fn(),
            register: (spec, c) => {
              slots[spec.name] = [spec, c]
            },
          },
          inject: (deps, fn) => {
            if (deps.every((k) => ctx[k])) fn(ctx)
          },
          effect: (fn) => cleanup.push(fn()),
          commandUi: {
            decorate: (spec) => {
              window.btw = () => spec.ui.run({ sessionId: 'A' })
            },
          },
          sidebarRightTabs: { register: () => {} },
          sidebarRight: {
            openTab: () => {
              controller = new AbortController()
              const tab = {
                id: 'one',
                signal: controller.signal,
                actions: { close: () => ctx.sidebarRight.close() },
              }
              mount('sidebar.right.pane.tab', side, { useTabInfo: () => ({ tab }) })
            },
            close: () => {
              controller.abort()
              side.render(null)
            },
          },
        }
        plugin.apply(ctx)
        mount('conversation.input.overlay', ReactDOM.createRoot(document.querySelector('#overlay')), {
          inputActions: {
            setDraft: (value) => {
              draft.value = value
            },
          },
          useInput: (select) => select({ draft: draft.value }),
        })
        mount(
          'conversation.session.header.utilities',
          ReactDOM.createRoot(document.querySelector('#header')),
          {},
        )
        window.requests = []
        window.fetch = async (_, init) => {
          const data = JSON.parse(init.body)
          window.requests.push(data)
          const chunk = (t) => 'data: ' + JSON.stringify(t) + '\n\n'
          if (
            data.question === 'slow' &&
            window.requests.filter((q) => q.question === 'slow').length === 1
          ) {
            return new Promise((_, reject) =>
              init.signal.addEventListener('abort', () => reject(Error('aborted'))),
            )
          }
          return new Response(
            chunk({ type: 'text-delta', text: '3 和 5，相差 2' }) +
              chunk({ type: 'done', finishKind: 'stop' }),
          )
        }
      })
      await page.locator('#header button').waitFor()
    }
    await reload()
    const input = page.locator('.dsh-btw-textarea')
    const button = (name) => page.getByRole('button', { name, exact: true })
    const output = page.locator('output')
    try {
      if (round === 1) {
        await checkQuickActions(page)
        await page.evaluate(() => localStorage.removeItem('dsh-aside.layout.v1'))
        await reload()
      }
      await page.locator('#header button').first().click()
      await input.waitFor()
      await page.keyboard.press('Escape')
      await input.waitFor({ state: 'hidden' })
      await page.evaluate(() => window.btw())
      await input.waitFor()
      await page.keyboard.press('Control+j')
      await input.waitFor({ state: 'hidden' })
      const startScroll = await page.evaluate(() => scrollY)
      await askFrom(page,0)
      await askFrom(page,1)
      assert.equal(await page.evaluate(() => scrollY), startScroll)
      await page.keyboard.insertText('拼音')
      assert.equal(await input.inputValue(), '拼音')
      await input.dispatchEvent('keydown',{key:'Enter',isComposing:true})
      await page.keyboard.press('Shift+Enter')
      await page.keyboard.insertText('第二行')
      assert.equal(await input.inputValue(),'拼音\n第二行')
      assert.equal(await page.evaluate(()=>window.requests.length),0)
      await button('仅选中片段').click()
      console.log(round,'PASS S1 S2 U5 mouse + focus + IME + newline')
      await input.fill('上限是多少？')
      await input.press('Enter')
      await output.waitFor()
      const first = await page.evaluate(() => window.requests[0])
      assert.equal(first.scope, 'selection')
      assert.deepEqual(first.selections.map(q=>q.text),['retryLimit = 3','retryLimit = 5'])
      assert.ok(!JSON.stringify(first).includes('UNSELECTED'))
      console.log(round, 'PASS selection and isolated payload')
      await askFrom(page,1)
      await input.fill('pending')
      for (let n = 0; n < 10; n++) {
        await button('钉到右侧边栏').click()
        await button('浮窗打开').waitFor()
        assert.equal(await input.count(), 1)
        await button('浮窗打开').click()
        await button('钉到右侧边栏').waitFor()
        assert.equal(await output.count(), 1)
        assert.equal(await input.inputValue(),'pending')
        assert.equal(await page.locator('.dsh-btw-quotes-item').count(),1)
      }
      console.log(round, 'PASS sidebar and float x10')
      await button('复制').click()
      assert.equal(await page.evaluate(() => window.copied), '3 和 5，相差 2')
      await button('填入主输入框').click()
      assert.match(
        await page.locator('[data-composer-card] textarea').inputValue(),
        /^Draft[\s\S]*相差 2/,
      )
      assert.equal(await page.evaluate(() => window.requests.length), 1)
      console.log(round, 'PASS editable draft')
      await input.fill('slow')
      await input.press('Enter')
      await button('停止').click()
      await button('重试').click()
      await output.nth(1).waitFor()
      assert.equal(await page.evaluate(() => window.requests.length), 3)
      assert.deepEqual(errors, [])
      console.log(round, 'PASS stop and retry; no page errors')
      await checkLayout(page, reload, round)
      assert.deepEqual(errors, [])
      await page.setViewportSize({ width: 580, height: 510 })
      await page.waitForFunction(() => {
        const rect = document.querySelector('.dsh-btw-textarea')?.getBoundingClientRect()
        return rect && rect.bottom <= innerHeight && rect.top >= 0 && rect.left >= 0 && rect.right <= innerWidth
      }, undefined, { timeout: 3000 })
      console.log(round, 'PASS composer in viewport at 580x510')
      if (round === 1) await page.screenshot({ path: 'artifacts/fixture.png' })
    } catch (e) {
      await page.screenshot({path:'artifacts/failed.png'})
      throw e
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
