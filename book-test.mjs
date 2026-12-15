import { solvePage } from './solve-page.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 5301 } })
const browser = await chromium.launch(
  process.env.CHROMIUM
    ? { executablePath: process.env.CHROMIUM }
    : { channel: 'chrome' },
)
try {
  for (const width of [375, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 375 ? 812 : 900 },
      hasTouch: width === 375,
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(12000)
    const click = (name) =>
      page.getByRole('button', { name, exact: true }).first().click()
    await page.route('**/api/sketchbook', (route) =>
      route.fulfill({
        json: {
          name: 'Reader',
          letters: Array.from({ length: 8 }, (_, i) => ({
            from: 'Friend ' + i,
            text: 'Test message ' + i,
            question: 'Question ' + i,
            answer: 'yes',
          })),
        },
      }),
    )
    await page.goto(server.resolvedUrls.local[0])
    await click('Open the sketchbook')
    await page.locator('.roam header button').nth(1).click()
    for (let i = 0; i < 5; i++) {
      await page.locator('.map button').nth(i).click()
      if (i === 0) await click('Got it')
      await page.locator('.list button').first().click()
      await click('Play')
      await solvePage(page, i * 5)
      await click('Next drawing')
      await page.locator('.list button').nth(3).click()
      await click('Play')
      await solvePage(page, i * 5 + 3)
      await click('Worlds')
    }
    await click('The letter trail')
    await page.locator('input[type=password]').fill('fixture')
    await click('Unlock sketchbook')
    await click('Read letters · 0/8')
    assert.equal(await page.locator('.shelf button:disabled').count(), 8)
    await page
      .locator('dialog')
      .getByText('Open world', { exact: true })
      .click()
    const places = [
      'Butterfly Mill',
      'Library of Whispers',
      'Singing Grove',
      'Moonwatch Tower',
      'Star Kennels',
      'Twin Bells',
      'Music Corner',
      'Message Tree',
    ]
    for (const [i, name] of places.entries()) {
      if (i === 0) {
        await page.keyboard.down('ArrowUp')
        await page.getByRole('button', { name: 'Investigate' }).waitFor()
        await page.keyboard.up('ArrowUp')
      } else {
        await click('Atlas')
        await click(name)
      }
      await click('Investigate')
      if (i === 0) {
        await page.locator('.trace').focus()
        for (let j = 0; j < 19; j++) await page.keyboard.press('Enter')
      }
      if (i === 1)
        for (const book of ['Seed', 'Rain', 'Sun', 'Leaf', 'Bloom'])
          await click(book)
      if (i === 2) {
        await click('Untimed waltz')
        for (const lane of 'ASDSADDSASDA') await click(lane)
      }
      if (i === 3)
        for (const clue of [
          'Inspect Window',
          'Inspect Desk',
          'Inspect Lantern',
          'Jay · blue · feathered · smooth',
        ])
          await click(clue)
      if (i === 4 || i === 5)
        for (const k of i === 4 ? 'DDRDURURURRDDLDDRD' : 'RDDRDLDDRRD')
          await page.keyboard.press(
            'Arrow' + { U: 'Up', D: 'Down', L: 'Left', R: 'Right' }[k],
          )
      if (i === 6) {
        await click('Play refrain')
        for (const key of ['Low', 'High', 'Middle', 'Low', 'Middle', 'High'])
          await click(key)
      }
      if (i === 7)
        for (const stamp of [
          'Mill',
          'Library',
          'Grove',
          'Tower',
          'Kennels',
          'Bells',
          'Music box',
        ])
          await click(stamp)
      await page.getByText('Question ' + i).waitFor()
      if (i === 0) {
        await page.reload()
        await click('Continue the story')
        await page.evaluate(() => document.fonts.ready)
        await click('Open envelope')
        await page.locator('input[type=password]').fill('fixture')
        await click('Unlock sketchbook')
        await page.locator('input[name=guess]').fill('wrong')
        await click('Check answer')
        await page.getByRole('alert').waitFor()
      }
      await page.locator('input[name=guess]').fill('yes')
      await click('Check answer')
      await click('Break seal')
      await page.getByText('Test message ' + i).waitFor()
      await click(i === 7 ? 'Follow Pip' : 'Keep the clue')
      console.log(width, name)
    }
    for (let i = 1; i <= 3; i++) await click('Paw print ' + i)
    await click('Read letters · 8/8')
    await page.locator('.shelf button').first().click()
    await click('Break seal')
    await page.getByText('Test message 0').waitFor()
    await click('Follow Pip')
    await click('Turn the last page')
    await click('Light the candles')
    await click('Show me the pattern')
    const pattern = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const observed = []
          const observer = new MutationObserver(() => {
            const lit = document.querySelector('.candles .lit')
            if (lit) {
              observed.push(lit.textContent)
              if (observed.length === 5) {
                observer.disconnect()
                resolve(observed)
              }
            }
          })
          observer.observe(document.querySelector('.candles'), {
            subtree: true,
            attributes: true,
            attributeFilter: ['class'],
          })
        }),
    )
    for (const n of pattern) await click('Candle ' + n)
    await click('Open the clearing')
    await click('Open letter 3 from Friend 2')
    await page.getByText('Test message 2').waitFor()
    await click('Close letter')
    await click('Make a wish')
    await page.getByText('Hold to wish').focus()
    await page.keyboard.down('Space')
    await page.getByText('Happy birthday, Reader').waitFor()
    await page.keyboard.up('Space')
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      click('Download your canvas'),
    ])
    assert.equal(await download.failure(), null)
    await click('Return to the title')
    const raw = await page.evaluate(() =>
      localStorage.getItem('lost-canvas-arcade-v1'),
    )
    assert(!raw.includes('Reader') && !raw.includes('Test message'))
    assert.equal(JSON.parse(raw).won.length, 10)
    assert.deepEqual(errors, [])
    console.log(width, 'five worlds, letters, candles and poster passed')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
