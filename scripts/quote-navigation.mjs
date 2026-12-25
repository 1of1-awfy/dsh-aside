import assert from 'node:assert/strict'
import { askFrom } from './layout-checks.mjs'

export async function checkQuoteNavigation(page, reload) {
  await page.setViewportSize({ width: 1180, height: 820 })
  await page.evaluate(() => localStorage.removeItem('dsh-aside.layout.v1'))
  await reload()
  await page.locator('[data-chat-flow]').evaluate(flow => {
    const port = document.createElement('section')
    port.setAttribute('data-conversation-scroll', '')
    port.dataset.conversationSession = 'A'
    port.style.cssText = 'height:420px;overflow:auto;width:440px'
    flow.replaceWith(port)
    port.append(flow)
    flow.innerHTML = `
      <p>默认值 <b>retryLimit = 3</b></p>
      <p>方案 A 沿用 <b>retryLimit = 3</b></p>
      ${Array.from({ length: 30 }, (_, i) => `<p>测试记录 ${i + 1}</p>`).join('')}
      <p>方案 B 改为 <b>retryLimit = 5</b></p>`
  })

  // Select the second occurrence, then scroll within the transcript to the other example.
  await askFrom(page, 1)
  await page.mouse.move(160, 240)
  await page.mouse.wheel(0, 2000)
  await page.waitForFunction(() => {
    const port = document.querySelector('[data-conversation-scroll]')
    return port.scrollTop + port.clientHeight >= port.scrollHeight - 1
  })
  await askFrom(page, 2)

  const jump = async (container, index, keyboard) => {
    const button = page.locator(container + ' button.dsh-btw-quote-index').filter({ hasText: '#' + index })
    if (keyboard) await button.press('Enter')
    else await button.click()
    await page.waitForFunction(i => {
      const expected = document.querySelectorAll('[data-chat-flow] b')[i]
      const clip = document.querySelector('[data-conversation-scroll]').getBoundingClientRect()
      const mark = CSS.highlights.get('dsh-btw-source')
      const range = mark?.values().next().value
      if (mark?.size !== 1 || !range.intersectsNode(expected) || range.toString() !== expected.textContent) return false
      const box = range.getBoundingClientRect()
      const composer = document.querySelector('[data-composer-seat]')?.getBoundingClientRect()
      return box.top >= clip.top && box.bottom <= (composer?.top ?? clip.bottom)
    }, index)
  }

  const input = page.locator('.dsh-btw-textarea')
  await input.fill('对比两种方案')
  await jump('.dsh-btw-pending-list', 1, false)
  await jump('.dsh-btw-pending-list', 2, true)
  assert.equal(await input.inputValue(), '对比两种方案')
  assert.equal(await page.evaluate(() => window.requests.length), 0)
  await input.press('Enter')
  await page.locator('output').waitFor()
  await page.getByRole('button', { name: '钉到右侧边栏' }).click()
  await page.locator('#side output').waitFor()
  await input.fill('尚未发送')
  await jump('.dsh-btw-turn-quotes', 1, true)
  await page.screenshot({ path: 'artifacts/quote-navigation.png' })
  // The real DSH scroll port includes a sticky composer that can cover its midpoint.
  await page.locator('[data-conversation-scroll]').evaluate(port => {
    const composer = document.querySelector('[data-composer-card]')
    composer.dataset.composerSeat = ''
    composer.style.cssText = 'position:sticky;bottom:0;height:230px;background:white'
    port.append(composer)
  })
  await jump('.dsh-btw-turn-quotes', 2, false)
  assert.equal(await input.inputValue(), '尚未发送')
  assert.equal(await page.locator('[data-composer-card] textarea').inputValue(), 'Draft')
  assert.equal(await page.evaluate(() => window.requests.length), 1)
  await page.waitForFunction(() => !CSS.highlights.has('dsh-btw-source'))
  await page.locator('[data-chat-flow] b').nth(1).evaluate(el => el.closest('p').remove())
  await page.getByRole('button', { name: '定位原文 #1' }).click()
  await page.getByRole('status').filter({ hasText: '暂时无法定位' }).waitFor()
  assert.equal(await page.evaluate(() => CSS.highlights.has('dsh-btw-source')), false)
  assert.equal(await page.evaluate(() => window.requests.length), 1)
  console.log('PASS pending and historical quote navigation, duplicate, sticky composer and stale source')
}
