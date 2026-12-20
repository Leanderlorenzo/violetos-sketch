const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')

async function test() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
    page.setDefaultTimeout(4000)
    const errors = []
    page.on('pageerror', e => { errors.push(e.message); console.error(e) })
    await page.goto(pathToFileURL(require('node:path').resolve(__dirname, '../index.html')).href)
    const canvas = page.locator('canvas')
    const pixel = () => canvas.evaluate(el => Array.from(el.getContext('2d').getImageData(540,936,1,1).data))
    const blank = [255,255,255,255]
    const stroke = async () => {
      const box = await canvas.boundingBox()
      const y = box.y + box.height / 2
      await page.mouse.move(box.x + box.width * .25, y)
      await page.mouse.down()
      await page.mouse.move(box.x + box.width * .75, y, { steps: 12 })
      await page.mouse.up()
    }
    await page.tap('[data-swatch="6"]')
    await stroke()
    const ink = await pixel()
    assert.ok(ink[2] > ink[0])
    await page.tap('[data-undo]')
    assert.deepEqual(await pixel(), blank)
    await page.tap('[data-redo]')
    assert.deepEqual(await pixel(), ink)
    await page.tap('[data-eraser]')
    await stroke()
    assert.deepEqual(await pixel(), blank)
    await page.tap('[data-undo]')
    await page.tap('[data-current]')
    await page.tap('[data-brush=moreink]')
    assert.equal(await page.locator('[data-swatch="0"]').getAttribute('aria-label'), 'Mulberry')
    await page.tap('[data-save]')
    await page.waitForSelector('.vs-shelf img')
    await page.reload()
    await page.locator('.vs-shelf img').evaluate(img => img.decode())
    await page.tap('.vs-shelf main button')
    assert.deepEqual(await pixel(), ink)
    await page.tap('[data-close]')
    await page.tap('[data-new]')
    assert.deepEqual(await pixel(), blank)
    if(process.env.SCREENSHOT) await page.screenshot({path:process.env.SCREENSHOT})
    assert.deepEqual(errors, [])
    console.log('Passed ink, undo, redo, eraser, palette, saved PNG reload and new page')
  } finally {
    await browser.close()
  }
}
test().catch(error => { console.error(error); process.exitCode = 1 })
