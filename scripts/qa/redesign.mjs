import chrome from '@sparticuz/chromium'
import { mkdirSync } from 'node:fs'
mkdirSync('/tmp/xd-tests', { recursive: true })
import { chromium } from 'playwright-core'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const require = createRequire(import.meta.url)
const browser = await chromium.launch({
  executablePath: await chrome.executablePath(),
  headless: true,
  args: chrome.args,
})
for (const [width, height] of [
  [1440, 900],
  [768, 1024],
  [390, 844],
  [320, 640],
]) {
  const page = await browser.newPage({
    viewport: { width, height },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(process.env.TEST_URL || 'http://127.0.0.1:4173/xd/')
  await page.locator('h1').waitFor()
  await page.evaluate(() => document.fonts.ready)
  const w = await page.evaluate(() => ({
    vw: innerWidth,
    scroll: document.documentElement.scrollWidth,
    overflow: [...document.querySelectorAll('.page *')]
      .filter(
        (e) =>
          e.getBoundingClientRect().right > innerWidth + 1 &&
          getComputedStyle(e).position !== 'absolute',
      )
      .map((e) => e.className)
      .slice(0, 6),
    resources: performance.getEntriesByType('resource').map((e) => e.name.split('/').pop()),
    navigation: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
  }))
  console.log(width, JSON.stringify(w))
  assert.equal(w.scroll, width)
  assert.equal(w.overflow.length, 0)
  assert(!w.resources.some((x) => x.startsWith('Lab-')))
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  let a = await page.evaluate(async () => await axe.run())
  console.log(
    'axe dark',
    width,
    a.violations.map((v) => v.id),
  )
  assert.equal(a.violations.length, 0)
  if (width === 1440 || width === 390)
    await page.screenshot({ path: `/tmp/xd-tests/${width}-dark.png`, fullPage: true })
  await page.getByRole('button', { name: /tema escuro/ }).click()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
  await page.waitForTimeout(250)
  a = await page.evaluate(async () => await axe.run())
  console.log(
    'axe light',
    width,
    a.violations.map((v) => v.id),
  )
  assert.equal(a.violations.length, 0)
  if (width === 1440)
    await page.screenshot({ path: '/tmp/xd-tests/desktop-light.png', fullPage: true })
  await page.keyboard.press('Control+k')
  await page.getByRole('dialog', { name: 'ir para...' }).waitFor()
  await page.getByRole('textbox', { name: 'buscar comando' }).fill('terminal')
  await page.keyboard.press('Enter')
  await page.getByRole('dialog', { name: 'Terminal do fabi.xd' }).waitFor()
  await page.getByRole('textbox', { name: 'Comando do terminal' }).fill('tema')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  await page.getByRole('textbox', { name: 'Comando do terminal' }).fill('som')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  assert.equal(
    await page.getByRole('button', { name: 'som', exact: true }).getAttribute('aria-pressed'),
    'true',
  )
  await page.getByRole('link', { name: 'lab', exact: true }).first().click()
  await page.getByRole('dialog', { name: 'lab do fabi.xd' }).waitFor()
  await page.getByRole('button', { name: 'pong' }).click()
  await page.getByRole('button', { name: 'objeto 3d' }).click()
  await page.getByRole('button', { name: 'Fechar lab' }).click()
  assert.equal(await page.locator('html').evaluate((e) => e.classList.contains('locked')), false)
  assert.deepEqual(errors, [])
  console.log('interaction checks passed', width)
  await page.close()
}
await browser.close()
