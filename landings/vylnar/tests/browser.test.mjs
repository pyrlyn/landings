import assert from 'node:assert/strict'
import test from 'node:test'
import { build, preview } from 'astro'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import AxeBuilder from '@axe-core/playwright'

const screenshots = 'build/screenshots'
const outDir = './build/signup-preview'
test('default build has no active registration on the landing or Docs', async t => {
  const server = await preview({ server: { host: '127.0.0.1', port: 14320 } })
  t.after(() => server.stop())
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const context = await browser.newContext({ baseURL: 'http://127.0.0.1:' + server.port })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  for (const path of ['/', '/docs/', '/docs/privacy/']) {
    await page.goto(path, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('input[type=email], #early-access, a[href*="#early-access"]').count(), 0)
    assert.doesNotMatch(await page.content(), /Get Early Access|early-access-v1|\/v1\/early-access/)
    await page.locator('nav a[href="/#coming-soon"]').click()
    await page.locator('#coming-soon').waitFor()
    await page.waitForFunction(() => document.activeElement?.id === 'coming-soon')
  }
  for (const [width, height] of [[390,844],[1511,1041]]) {
    await page.setViewportSize({ width, height })
    for (const colorScheme of ['light','dark']) {
      await page.emulateMedia({ colorScheme })
      await page.goto('/', { waitUntil: 'networkidle' })
      assert.equal(await page.locator('html').getAttribute('data-theme'), colorScheme)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      const results = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
      assert.deepEqual(results.violations.map(v => [v.id, v.nodes.map(n => n.target)]), [])
    }
  }
  assert.deepEqual(errors, [])
  await page.locator('.intro .primary').click()
  await page.getByRole('searchbox').waitFor()
})
test('production preview', async t => {
  process.env.PUBLIC_EARLY_ACCESS_ENABLED = 'true'
  process.env.PUBLIC_EARLY_ACCESS_URL = '/v1/early-access'
  await build({ outDir })
  const server = await preview({ outDir, server: { host: '127.0.0.1', port: 14321 } })
  t.after(() => server.stop())
  const baseURL = 'http://127.0.0.1:' + server.port
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  await mkdir(screenshots, { recursive: true })
  for (const [width, height] of [[1511,1041],[390,844],[320,700],[1024,768]]) {
    for (const colorScheme of ['light','dark']) {
      await t.test(colorScheme + ' at ' + width, async () => {
        const context = await browser.newContext({ baseURL, viewport:{width,height}, colorScheme })
        const page = await context.newPage()
        await page.goto('/', { waitUntil:'networkidle' })
        assert.equal(await page.locator('html').getAttribute('data-theme'), colorScheme)
        await page.screenshot({ path:screenshots+'/'+colorScheme+'-'+width+'.png', fullPage:true })
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        assert.equal(await page.getByRole('link', {name:/download/i}).count(), 0)
        if (width === 390) {
          await page.getByRole('button',{name:'Menu'}).press('Enter')
          assert.equal(await page.locator('nav').isVisible(), true)
          await page.keyboard.press('Escape')
          assert.equal(await page.getByRole('button',{name:'Menu'}).evaluate(b => b === document.activeElement), true)
          await page.getByRole('button',{name:'Menu'}).press('Enter')
          await page.locator('nav a').last().press('Tab')
          assert.equal(await page.locator('nav').isVisible(), false)
        }
        if (width === 1511 || width === 390) {
          const results = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
          assert.deepEqual(results.violations.map(v => [v.id, v.nodes.map(n => n.target)]), [])
        }
        await context.close()
      })
    }
  }
  await t.test('all navigation and guides resolve locally', async () => {
    const page = await browser.newPage({ baseURL })
    const seen = new Set()
    for (const path of ['/', '/docs/']) {
      await page.goto(path)
      for (const href of await page.locator('a').evaluateAll(links => links.map(link => link.href))) {
        const url = new URL(href)
        assert.equal(url.origin, baseURL)
        if (!seen.has(href)) {
          const result = await page.request.get(href)
          assert.equal(result.status(), 200, href)
          if (url.hash) assert.ok((await result.text()).includes('id="' + url.hash.slice(1) + '"'), href)
          seen.add(href)
        }
      }
    }
  })
  await t.test('consent, loading, retry, neutral success and keyboard navigation', async () => {
    const page = await browser.newPage({ baseURL })
    let attempts = 0
    let release
    const pending = new Promise(resolve => { release = resolve })
    await page.route('**/v1/early-access', async route => {
      const req = route.request()
      assert.equal(req.method(), 'POST')
      assert.deepEqual(req.postDataJSON(), {email:'test@example.test',consent:true,consent_version:'early-access-v1',website:''})
      attempts++
      await pending
      await route.fulfill({ status: [503,429,400,202][attempts-1] })
    })
    await page.goto('/')
    await page.locator('.intro .primary').press('Enter')
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'email')
    await page.keyboard.type('test@example.test')
    await page.keyboard.press('Enter')
    assert.equal(attempts,0)
    await page.locator('#consent').press('Space')
    const submit = page.locator('form button')
    await submit.press('Enter')
    await page.getByText('Sending your request…').waitFor()
    assert.ok(await submit.isDisabled())
    release()
    await page.getByText(/couldn’t send/).waitFor()
    assert.equal(await submit.evaluate(b => b === document.activeElement), true)
    await page.keyboard.press('Enter')
    await page.getByText(/Too many/).waitFor()
    await page.keyboard.press('Enter')
    await page.getByText(/Check your email/).waitFor()
    assert.equal(await page.evaluate(() => document.activeElement.id), 'email')
    await page.keyboard.press('Enter')
    await page.getByText(/was received/).waitFor()
    assert.equal(await page.getByRole('status').evaluate(s => s === document.activeElement), true)
    assert.equal(await page.locator('#email').inputValue(),'')
    assert.equal(await page.locator('#consent').isChecked(),false)
    await page.getByRole('button',{name:'Dark theme'}).click()
    await page.locator('nav').getByText('Docs').click()
    await page.getByRole('searchbox').fill('launcher')
    await page.locator('.cards a').filter({hasText:'Launcher'}).first().click()
    assert.match(page.url(),/docs\/launcher\//)
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark')
  })
})
