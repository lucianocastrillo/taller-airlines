// Frames per second of La Docta in a busy spot of the city on a rainy night, for each quality.
// Needs `npm run build` and a preview open: npm run preview -- --port 4390, then node scripts/laDoctaFps.ts
// "laptop" is Alta at 1440x900 with a Retina screen; "phone" is Baja at 412x915, touch, with the CPU 4x slower.
import { chromium } from '@playwright/test'

const url = process.env.SHOTS_URL ?? 'http://localhost:4390/taller-airlines/la-docta/'
const runs = [
  { name: 'laptop Alta', q: 2, viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, isMobile: false, hasTouch: false, cpu: 1 },
  { name: 'laptop Media', q: 1, viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, isMobile: false, hasTouch: false, cpu: 1 },
  { name: 'phone Baja', q: 0, viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, cpu: 4 },
  { name: 'phone Media', q: 1, viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, cpu: 4 },
]

// UNCAPPED=1 lifts the 60 fps screen limit, to see how much room is left.
const uncapped = process.env.UNCAPPED ? ['--disable-gpu-vsync', '--disable-frame-rate-limit'] : []
const browser = await chromium.launch({ args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), ...uncapped] })
for (const { name, q, cpu, ...device } of runs) {
  const page = await browser.newPage(device)
  await page.goto(url)
  await page.waitForFunction(`!document.querySelector('#load')&&document.querySelector('#menu button')`, undefined, { timeout: 60_000 })
  await page.evaluate(`{enter(newP('Ana','pesado',rlook()),0);FX.wet=true;OPT.q=${q};resize();const p=free(0,6);me.x=p.x;me.z=p.z;me.inv=99}`)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
  await page.waitForTimeout(3000)
  // Ten seconds of frames; the slowest 1% says whether it stutters.
  const r = await page.evaluate(() => new Promise<{ fps: number; low: number }>(done => {
    const t: number[] = []
    const f = (n: number) => { t.push(n); if (n - t[0] < 10_000) requestAnimationFrame(f); else {
      const d = t.slice(1).map((v, i) => v - t[i]).sort((a, b) => b - a)
      done({ fps: Math.round((t.length - 1) / ((n - t[0]) / 1000)), low: Math.round(1000 / d[Math.floor(d.length / 100)]) })
    } }
    requestAnimationFrame(f)
  }))
  console.log(`${name}: ${r.fps} fps, 1% low ${r.low} fps`)
  await page.close()
}
await browser.close()
