// Real DSH Web with an isolated local model fixture. Use an empty test profile only.
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const url = process.env.ASIDE_TEST_URL
assert.ok(
  url && /^http:\/\/127\.0\.0\.1:\d+\/?$/.test(url),
  'Set ASIDE_TEST_URL to the disposable DSH loopback URL',
)
const browser = await chromium.launch({ channel: 'chrome' })
await mkdir('artifacts', { recursive: true })
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 850 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url)
  page.setDefaultTimeout(6500)
  const preview = page.getByText('继续', { exact: true }).first()
  if (
    (await preview.isVisible().catch(() => false)) ||
    (await preview.waitFor({ timeout: 3500 }).then(
      () => true,
      () => false,
    ))
  )
    await preview.click()
  const log = async () => console.error('DSH UI check failed')
  const fs = require('fs'),
    { chromium } = require(process.cwd() + '/node_modules/playwright-core')
  ;(async () => {
    const browser = await chromium.launch({ channel: 'chrome' })
    const page = await browser.newPage({ viewport: { width: 1360, height: 850 } })
    page.on('pageerror', (e) => console.log('error', e.message.slice(0, 120)))
    const url = fs.readFileSync(__dirname + '/running.log', 'utf8').match(/http:\/\/127.0.0.1:\d+\S*/)[0]
    await page.goto(url)
    await page.waitForTimeout(2500)
    const inspect = async () =>
      console.log(
        (await page.locator('body').innerText()).slice(0, 500),
        await page.locator('button').evaluateAll((l) =>
          l
            .map((i) => i.title || i.getAttribute('aria-label'))
            .filter(Boolean)
            .slice(-22),
        ),
      )
    const click = async (name) =>
      page
        .getByText(name, { exact: true })
        .first()
        .click({ timeout: 1800 })
        .catch(() => {})
    page.setDefaultTimeout(4000)
    await click('继续')
    await page.waitForTimeout(600)
    const log = async () => console.log((await page.locator('body').innerText()).slice(-630))

    const draft = page.locator('[data-composer-input][contenteditable=true]').first()
    const input = page.locator('.dsh-btw-textarea')
    const btn = (name) => page.getByRole('button', { name, exact: true }).first()
    const round = Number(process.argv[2] || 1)
    assert.ok(Number.isSafeInteger(round))
    const shot = async (name) => page.screenshot({ path: 'artifacts/' + name + round + '.png' })
    try {
      await draft.fill('TEST_START_' + round + ' 比较两种重试方案')
      await draft.press('Enter')
      await page.getByText('retryLimit = 5', { exact: true }).first().waitFor({ timeout: 10000 })
      const select = async (n) => {
        await page.evaluate((n) => {
          const text = 'retryLimit = ' + n
          const w = document.createTreeWalker(
            document.querySelector('[data-chat-flow]') || document.body,
            NodeFilter.SHOW_TEXT,
          )
          while (w.nextNode()) {
            const i = w.currentNode.textContent.indexOf(text)
            if (i < 0) continue
            const r = new Range()
            r.setStart(w.currentNode, i)
            r.setEnd(w.currentNode, i + text.length)
            const sel = window.getSelection()
            sel.removeAllRanges()
            sel.addRange(r)
            w.currentNode.parentElement.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
            return
          }
          throw Error('missing text')
        }, n)
        await page.locator('[data-dsh-btw-root=capsule] button').first().click()
      }
      await select(3)
      await select(5)
      await btn('仅选中片段').click()
      await input.fill('TEST_ASIDE_' + round + ' 按引用顺序说出两个上限和差值')
      await input.press('Enter')
      await btn('填入主输入框').waitFor()
      console.log('PASS two excerpts and isolated prompt', new Date().toISOString())
      await input.fill('TEST_FOLLOW_' + round + ' 只把第二个改为 6，新的差值是多少？')
      await input.press('Enter')
      await page.getByText('新差值是 3。', { exact: true }).first().waitFor()
      await shot('aside')
      const before = await page.locator('body').innerText()
      assert.ok(!before.includes('主任务已完成'))
      await btn('钉到右侧边栏').click()
      await btn('浮窗打开').waitFor()
      assert.equal(await input.count(), 1)
      await btn('浮窗打开').click()
      await btn('钉到右侧边栏').waitFor()
      await input.fill('TEST_SLOW_' + round)
      await input.press('Enter')
      await page.waitForTimeout(400)
      await btn('停止').click()
      await btn('重试').click()
      console.log('PASS follow-up, sidebar and retry', new Date().toISOString())
      await page.getByText('进度 2', { exact: true }).first().waitFor({ timeout: 12000 })
      await page.getByText('主任务已完成', { exact: true }).first().waitFor({ timeout: 17000 })
      await btn('停止').waitFor({ state: 'hidden', timeout: 6000 })
      await draft.fill('第一行草稿\n第二行草稿')
      await btn('填入主输入框').click()
      await page.waitForTimeout(500)
      assert.deepEqual(errors, [])
      assert.match(await draft.innerText(), /第一行草稿[\s\S]*第二行草稿[\s\S]*差值是 2/)
      await shot('draft')
      console.log('PASS concurrent main task, draft insertion', new Date().toISOString())
    } catch (e) {
      await log()
      await shot('error')
      throw e
    }
    await browser.close()
  })().catch((e) => {
    console.error(e.message)
    process.exit(1)
  })
} finally {
  await browser.close()
}
