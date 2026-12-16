import assert from 'node:assert/strict'

// Only read geometry. The browser must perform hit testing, selection and clicks.
export async function askFrom(page, index) {
  const el = page.locator('[data-chat-flow] b').nth(index)
  const box = await el.boundingBox()
  const y = box.y + box.height / 2
  assert.ok(y > 0 && y < page.viewportSize().height, 'Offscreen fixture: '+JSON.stringify(box))
  await page.mouse.move(box.x + 1, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 1, y, { steps: 12 })
  await page.mouse.up()
  assert.equal(await page.evaluate(() => getSelection()?.toString()), await el.innerText())
  await page.locator('[data-dsh-btw-root="capsule"] button').first().click()
  await page.waitForFunction(() => document.activeElement?.matches('.dsh-btw-textarea'))
}

export async function checkLayout(page, reload, round) {
  const card = page.locator('.dsh-btw-card')
  const input = page.locator('.dsh-btw-textarea')
  const grip = page.locator('.dsh-btw-grip')
  const button = name => page.getByRole('button', {name,exact:true})
  const wait = () => page.waitForTimeout(220)
  const bounds = async () => {
    await wait()
    const rect = await card.boundingBox()
    const vp = page.viewportSize()
    assert.ok(rect.x >= 7.9 && rect.y >= 7.9 && rect.x + rect.width <= vp.width - 7.9 &&
      rect.y + rect.height <= vp.height - 7.9, JSON.stringify(rect))
    return rect
  }
  const drag = async (target, dx, dy, cancel = false) => {
    const b = await target.boundingBox()
    const x = b.x + Math.min(b.width / 2, 80), y = b.y + b.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps: 10 })
    if (cancel) await target.dispatchEvent('pointercancel', { pointerId: 1, bubbles: true })
    await page.mouse.up()
  }
  const same = (a, b) => {
    for (const k of ['x','y','width','height']) assert.ok(Math.abs(a[k] - b[k]) <= 2,
      JSON.stringify({ a, b }))
  }

  const header = page.locator('.dsh-btw-card-header')
  await input.fill('未发问题')
  await askFrom(page, 0)
  await button('关闭').click()
  await page.keyboard.press('Control+j')
  assert.equal(await input.inputValue(),'未发问题')
  assert.equal(await page.locator('.dsh-btw-quotes-item').count(),1)
  const start = await bounds()
  await drag(grip, -60, 80)
  const resized = await bounds()
  console.log(round, 'L3 drag', JSON.stringify(start), JSON.stringify(resized))
  assert.ok(start.width - resized.width >= 40 && resized.height - start.height >= 40,
    JSON.stringify({start,resized}))
  await grip.focus()
  await page.keyboard.press('ArrowRight')
  assert.equal((await bounds()).width, resized.width + 16)
  const original = await bounds()
  await drag(header, -100, -60, true)
  await page.mouse.move(120, 100)
  same(original, await bounds())
  await drag(grip, 60, 60, true)
  await page.mouse.move(140, 120)
  same(original, await bounds())
  for (const [dx,dy] of [[-1600,0],[1600,0],[0,-1200],[0,1200]]) {
    await drag(header,dx,dy)
    const r = await bounds()
    if (dx) assert.equal(dx < 0 ? r.x : page.viewportSize().width - r.x - r.width,8)
    if (dy) assert.equal(dy < 0 ? r.y : page.viewportSize().height - r.y - r.height,8)
  }
  await drag(grip, 1400, 1100)
  await bounds()
  await grip.focus()
  await page.keyboard.press('Home')
  assert.equal((await bounds()).width,468)
  assert.equal(await input.inputValue(),'未发问题')
  assert.equal(await page.locator('output').count(),2)
  assert.equal(await page.locator('.dsh-btw-quotes-item').count(),1)
  assert.equal(await page.evaluate(()=>localStorage.getItem('dsh-aside.layout.v1')),null)
  console.log(round,'PASS S4 L2 L3 U3 E5 move, resize, cancel, Home and retained content')

  await button('清空 / 新开 BTW').click()
  assert.equal(await input.inputValue(),'')
  assert.equal(await page.locator('.dsh-btw-quotes-item').count(),0)
  await askFrom(page,0)
  await askFrom(page,0)
  await page.getByRole('status').filter({hasText:'已在'}).waitFor()
  for(let i=1;i<=8;i++) await askFrom(page,i)
  await page.getByRole('status').filter({hasText:'最多'}).waitFor()
  assert.equal(await page.locator('.dsh-btw-quotes-item').count(),8)
  await input.fill('多行输入\n'.repeat(10))
  await wait()
  await drag(grip,-65,-65)
  const desktop = await bounds()
  for (const [width,height] of [[580,510],[390,844]]) {
    await page.setViewportSize({width,height})
    const r = await bounds()
    assert.ok(r.height <= height / 2)
    for (const el of [input, page.locator('.dsh-btw-submit-btn'),button('仅选中片段'),button('主对话与选文')]) {
      const b = await el.boundingBox()
      assert.ok(b.x >= r.x && b.y >= r.y && b.x+b.width <= r.x+r.width && b.y+b.height <= r.y+r.height,
        JSON.stringify({b,r}))
    }
    await button('收起浮窗').click()
    const folded = await bounds()
    assert.ok(folded.height <= 52)
    await button('展开浮窗').click()
    assert.equal(await page.locator('.dsh-btw-quotes-item').count(),8)
    assert.ok((await input.inputValue()).includes('多行输入'))
    console.log(round,'PASS L4 L5 compact',width,height,'height',r.height,'folded',folded.height)
  }
  await page.setViewportSize({width:1180,height:820})
  same(desktop,await bounds())
  await button('恢复自动布局').click()
  await button('清空 / 新开 BTW').click()
  assert.ok(await page.locator('.dsh-btw-submit-btn').isDisabled())
  await input.fill('保存布局时的私密输入')
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(()=>window.requests.length),3)
  assert.equal(await input.inputValue(),'保存布局时的私密输入')
  await wait()
  await drag(header, -120, -130)
  await drag(grip,-80,80)
  const saved=await bounds()
  await button('钉到右侧边栏').click()
  await button('浮窗打开').waitFor()
  await page.keyboard.press('Control+j')
  await input.waitFor({state:'hidden'})
  await page.keyboard.press('Control+j')
  await button('浮窗打开').click()
  await button('关闭').click()
  await reload()
  await page.keyboard.press('Control+j')
  await input.waitFor()
  same(saved,await bounds())
  assert.equal(await input.inputValue(),'')
  console.log(round,'PASS U1 U2 U4 same-origin reload, mode and quote feedback',JSON.stringify(saved))
}
