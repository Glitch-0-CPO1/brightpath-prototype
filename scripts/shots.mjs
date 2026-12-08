// Screenshot helper for visual checks: node scripts/shots.mjs /login /parent ...
// Captures each route at desktop (1440) and mobile (390) widths into ./screenshots.
// Optional env: BASE (default http://localhost:5173), WIDTHS (e.g. "1440"), FULL=0 for viewport only.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const base = process.env.BASE ?? 'http://localhost:5173'
const widths = (process.env.WIDTHS ?? '1440,390').split(',').map(Number)
const full = process.env.FULL !== '0'
const routes = process.argv.slice(2).map((r) => (r === 'home' ? '/' : r.startsWith('/') ? r : '/' + r))
if (!routes.length) routes.push('/')

mkdirSync('screenshots', { recursive: true })
const browser = await chromium.launch()
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w > 600 ? 900 : 844 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.error(`[pageerror] ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') console.error(`[console] ${m.text()}`) })
  for (const r of routes) {
    await page.goto(base + r, { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    const name = (r === '/' ? 'home' : r.slice(1).replace(/[/?=&]/g, '_')) + `-${w}.png`
    await page.screenshot({ path: `screenshots/${name}`, fullPage: full })
    console.log('saved', name)
  }
  await ctx.close()
}
await browser.close()
