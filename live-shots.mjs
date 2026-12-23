import { chromium } from 'playwright'
const url = 'https://mohamed-zarea-3d.vercel.app/'
const [label, w, h] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])]
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] })
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
const page = await ctx.newPage()
const errs = []
page.on('pageerror', e => errs.push(String(e).slice(0,200)))
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0,200)) })
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(6000)
const pos = await page.evaluate(() => {
  const ch = Array.from(document.querySelectorAll('[data-chapter]')).map(e => e.getBoundingClientRect().top + window.scrollY)
  return { work: ch, about: document.querySelector('#about').getBoundingClientRect().top + window.scrollY, max: document.body.scrollHeight - window.innerHeight }
})
const shots = [['hero', 0], ['work2', pos.work[1]], ['work4', pos.work[3]], ['about', pos.about], ['contact', pos.max]]
for (const [name, y] of shots) {
  await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
  await page.waitForTimeout(7000)
  await page.screenshot({ path: `/downloads/shots3d/live-${label}-${name}.png` })
}
console.log(label, 'errors:', errs.length ? errs.join(' | ') : 'none')
await browser.close()
