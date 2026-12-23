// Screenshots of the same six places of La Docta, to compare its look before and after a graphics change.
// Needs `npm run build` and a preview open: npm run preview -- --port 4390, then node scripts/laDoctaShots.ts before
// It writes public/la-docta/docs/<place>-<name>.png, at desktop size and the quality the game picks on a laptop (Alta).
import { chromium } from '@playwright/test'

const name = process.argv[2]
if (!name) throw new Error('Say which shots these are, as in: node scripts/laDoctaShots.ts before')
const url = process.env.SHOTS_URL ?? 'http://localhost:4390/taller-airlines/la-docta/'
const places = {
  'plaza-san-martin': [0, 6],
  'catedral-y-cabildo': [-32, 9],
  'paseo-del-buen-pastor': [0, 104],
  'paseo-de-guemes': [-128, 92],
  'parque-sarmiento': [112, 132],
  'costanera-del-suquia': [0, -90],
  // street corners in front of ordinary blocks, one per neighbourhood, to compare the buildings themselves
  'barrio-centro': [45, 45],
  'barrio-nueva-cordoba': [13, 173],
  'barrio-alberdi': [-147, 13],
  'barrio-alta-cordoba': [109, -147],
  'barrio-san-vicente': [237, 13],
}

// Its 3D runs at a sixth of its speed on the software renderer of headless Chromium, so on a Mac it draws on the GPU.
const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
await page.goto(url)
await page.waitForFunction(`!document.querySelector('#load')&&document.querySelector('#menu button')`, undefined, { timeout: 60_000 })
// A new character each run; the HUD is hidden, it is not what changes.
// Always a dry night, so the rain picked by the date does not change the comparison.
await page.evaluate(`enter(newP('Ana','pesado',rlook()),0);if(typeof FX<'u')FX.wet=false`)
await page.addStyleTag({ content: '#hud{display:none!important}' })
for (const [place, [x, z]] of Object.entries(places)) {
  await page.evaluate(`{const q=free(${x},${z});me.x=q.x;me.z=q.z;me.path=[];me.tgt=null;me.inv=99}`)
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `public/la-docta/docs/${place}-${name}.png` })
  console.log(`public/la-docta/docs/${place}-${name}.png`)
}
await browser.close()
