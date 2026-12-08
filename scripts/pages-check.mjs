// Smoke test for a GitHub Pages build served under a sub-path.
// Usage: node scripts/pages-check.mjs [baseUrl]   (default http://localhost:4173/brightpath-prototype)
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
mkdirSync('screenshots', { recursive: true })
const base = (process.argv[2] ?? 'http://localhost:4173/brightpath-prototype').replace(/\/$/, '')
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/parent/billing')) errors.push(`${r.status()} ${r.url()}`) })
await page.goto(base + '/', { waitUntil: 'networkidle' })
console.log('landing title:', await page.locator('h1').first().textContent())
await page.getByRole('button', { name: /Start at the login screen/ }).click()
await page.waitForURL(/\/login$/)
console.log('after click:', page.url())
// Deep link, as if a friend opened a shared link or refreshed
await page.goto(base + '/parent/billing', { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
console.log('deep link h1:', await page.locator('h1').first().textContent(), '|', page.url())
await page.screenshot({ path: 'screenshots/pages-billing.png' })
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no errors')
await browser.close()
