// Ad-hoc interaction check: node scripts/check.mjs <name> <width> <route> '<js steps using page>'
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
mkdirSync('screenshots', { recursive: true })
const [name, width, route, steps = ''] = process.argv.slice(2)
const w = Number(width)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: w, height: w > 600 ? 900 : 844 } })
page.on('pageerror', (e) => console.error('[pageerror]', e.message))
page.on('console', (m) => { if (m.type() === 'error') console.error('[console]', m.text()) })
await page.goto('http://localhost:5173' + (route.startsWith('/') ? route : '/' + route), { waitUntil: 'networkidle' })
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
await new AsyncFunction('page', steps)(page)
await page.waitForTimeout(300)
await page.screenshot({ path: `screenshots/${name}.png`, fullPage: process.env.FULL !== '0' })
console.log('saved', name, 'url=', page.url())
await browser.close()
