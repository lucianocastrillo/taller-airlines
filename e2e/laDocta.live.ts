import { expect, test, type Page } from '@playwright/test'
import { livePort } from './ports.ts'

// La Docta with two players against the real service: npm run test:live. With SITE_URL=https://lucianocastrillo.github.io/taller-airlines/
// it plays the published page; without it, the build on this computer. Both on the channel la-docta.
const url = new URL('la-docta/', process.env.SITE_URL ?? `http://localhost:${livePort}/taller-airlines/`).href

// Its 3D runs at a sixth of its speed on the software renderer of headless Chromium, so on a Mac it draws on the GPU.
test.use({ launchOptions: { args: ['--use-angle=metal'] } })

// The game is plain scripts, so the test reaches its globals by name.
const run = <T>(page: Page, code: string) => page.evaluate<T>(code)
const until = (page: Page, code: string, timeout = 20_000) =>
  page.waitForFunction(code, undefined, { timeout, polling: 200 }).catch((error: Error) => Promise.reject(new Error(`Never true: ${code}\n${error.message}`)))
const logHas = (page: Page, text: string) => until(page, `document.querySelector('#ll').textContent.includes(${JSON.stringify(text)})`)
// The game's buttons are drawn when their window is open; this presses one with the same action.
const press = (page: Page, action: string, value = '') =>
  run(page, `{const b=document.createElement('button');b.dataset.a='${action}';b.dataset.v='${value}';document.body.append(b);b.click();b.remove()}`)

async function enter(page: Page, name: string, problems: string[]) {
  page.on('pageerror', (error) => problems.push(`${name}: ${error.message}`))
  // On this computer live.js would pick la-docta-local; its LIVE_CFG override puts it on the published channel.
  await page.addInitScript(() => Object.assign(window, { LIVE_CFG: { channel: 'la-docta' } }))
  page.on('websocket', (socket) => socket.on('framesent', ({ payload }) => {
    const topic = (JSON.parse(String(payload)) as { topic: string }).topic
    if (topic !== 'phoenix' && topic !== 'realtime:la-docta') problems.push(`${name} used ${topic}`)
  }))
  await page.goto(url)
  await until(page, `!document.querySelector('#load')&&document.querySelector('#menu button')`, 60_000)
  await run(page, `enter(newP(${JSON.stringify(name)},'pesado',rlook()),0)`)
}

async function play(page: Page, name: string, problems: string[]) {
  await enter(page, name, problems)
  await until(page, `Net.on==1`)
}

test('two players do everything together in La Docta', async ({ browser }) => {
  test.setTimeout(600_000)
  const problems: string[] = []
  const [a, b] = await Promise.all([browser.newPage(), browser.newPage()])
  await play(a, 'Ana', problems)
  await play(b, 'Beto', problems)
  const idA = await run<string>(a, 'Net.id')
  const idB = await run<string>(b, 'Net.id')

  // Seeing each other move
  await until(a, `Net.av.get('${idB}')?.a`)
  await until(b, `Net.av.get('${idA}')?.a`)
  const x = await run<number>(a, `me.x+=4;me.x`)
  await until(b, `Math.abs(Net.av.get('${idA}').x-${x})<.3`)

  // Chat
  await a.locator('#ch').fill('Qué hacés, culiado')
  await a.locator('#ch').press('Enter')
  await logHas(b, 'Ana: Qué hacés')

  // Crew: Ana invites, Beto accepts, and band chat reaches him
  await run(a, `Net.invite('${idB}','b')`)
  await expect(b.locator('#ask')).toBeVisible({ timeout: 20_000 })
  await b.locator('#ask [data-a=yes]').click()
  await logHas(a, 'Beto se sumó a tu banda')
  await a.locator('#ch').fill('/vamos a la raid')
  await a.locator('#ch').press('Enter')
  await logHas(b, '[Banda] Ana: vamos a la raid')

  // Sharing a drink: Beto sits, Ana stands next to him and shares a fernet
  await run(b, `{const s=W.seats.find(s=>!s.tk&&ZONES[zoneAt(s.x,s.z)]?.safe)||W.seats.find(s=>!s.tk);sit(s)}`)
  await until(a, `Net.av.get('${idB}').s.q>0`)
  await run(a, `{const s=Net.av.get('${idB}').s;const q=free(s.x+1.5,s.z);me.x=q.x;me.z=q.z}`)
  await until(b, `Math.hypot(Net.av.get('${idA}').s.x-me.x,Net.av.get('${idA}').s.z-me.z)<6`)
  const fernet = await run<number>(b, `P.it.fernet||0`)
  await press(a, 'gift', 'fernet')
  await logHas(b, 'Ana te convidó fernet')
  expect(await run<number>(b, `P.it.fernet||0`)).toBe(fernet + 1)
  await run(b, `standUp()`)

  // Duel: Beto challenges, Ana accepts, Beto wins
  await run(b, `Net.invite('${idA}','d')`)
  await expect(a.locator('#ask')).toBeVisible({ timeout: 20_000 })
  await a.locator('#ask [data-a=yes]').click()
  await until(b, `Net.duel&&Net.duel.t<=0&&duelFoe()`)
  await run(b, `window.hit=setInterval(()=>{const f=duelFoe();if(f){me.x=f.x+1;me.z=f.z;me.acd=0;basic(f)}},150)`)
  await expect(a.locator('#bn')).toContainText('Perdiste el duelo', { timeout: 60_000 })
  await expect(b.locator('#bn')).toContainText('Ganaste el duelo', { timeout: 20_000 })
  await run(b, `clearInterval(hit)`)

  // A wall drawing by Ana shows on Beto's wall
  const wall = await run<string>(a, `{const w=W.walls[0];donePaint(w,{t:'ANA',c:2,f:1},1);w.id}`)
  await until(b, `Net.wl['${wall}']?.t=='ANA'`)

  // One full raid: Ana leads Los Túneles, Beto joins. Strong gear so the test does not take an hour
  for (const page of [a, b]) await run(page, `{let g;do g=mkGear(40,3);while(g.slot!='arma');g.up=9;P.eq.arma=g;P.st.agu=400;calc();P.hp=D.mhp;rebuild()}`)
  await run(a, `ui.rk='tuneles'`)
  await press(a, 'rgo', '0')
  await until(b, `Net.mates().some(m=>m.s.i)`)
  await press(b, 'rjoin')
  await until(a, `T&&mates().length==1`)
  await until(b, `T&&!T.host`)
  // Both farm on their own; whoever leads opens the next floor when it is clean. While they work together (coop) they only heal
  const fight = `window.farm=setInterval(()=>{if(!T)return;if(me.dead)return;P.hp=D.mhp;if(window.coop)return;me.auto=1;me.home={x:RX,z:0};if(T.host&&T.st.done&&T.fl<RD.floors.length-1)towerUp()},500)`
  for (const page of [a, b]) await run(page, fight)
  // Beto's own hits go to Ana, who runs the enemies
  await until(b, `T&&Object.keys(T.dmg).length>0`, 60_000)
  const stand = (page: Page, x: number, z: number) => run(page, `{me.auto=0;me.path=[];me.tgt=null;me.x=RX+${x};me.z=${z}}`)
  const onFloor = async (floor: number) => {
    for (const page of [a, b]) await until(page, `T&&T.fl==${floor}&&T.st.mc`, 240_000)
    for (const page of [a, b]) await run(page, `window.coop=1`)
  }
  // Tramo 2: each stands on one of the two switches at the same time, and the lift opens
  await onFloor(1)
  const switches = await run<number[][]>(a, `RD.floors[1].sw`)
  await stand(a, switches[0][0], switches[0][1])
  await stand(b, switches[1][0], switches[1][1])
  for (const page of [a, b]) await until(page, `T.st.mc[4]==1`)
  for (const page of [a, b]) await run(page, `window.coop=0`)
  // Tramo 3: both pick up the garrafa, one on each side, and carry it to the pump a metre at a time. It goes where they both are
  await onFloor(2)
  const [[x0, z0], [x1, z1]] = await run<number[][]>(a, `RD.floors[2].carry`)
  await stand(a, x0, z0 - 0.8)
  await stand(b, x0, z0 + 0.8)
  for (const page of [a, b]) await until(page, `me.near?.k=='carry'`)
  for (const page of [a, b]) await page.keyboard.press('e')
  await until(a, `T.st.mc[5]==1`)
  const steps = Math.ceil(Math.hypot(x1 - x0, z1 - z0))
  for (let i = 1; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps, z = z0 + ((z1 - z0) * i) / steps
    await stand(a, x, z - 0.8)
    await stand(b, x, z + 0.8)
    await until(a, `T.st.mc[4]==1||Math.hypot(T.st.mc[2]/10-(${x}),T.st.mc[3]/10-(${z}))<.3`)
  }
  for (const page of [a, b]) await until(page, `T.st.mc[4]==1`)
  for (const page of [a, b]) await run(page, `window.coop=0`)
  const floors = await run<number>(a, `RD.floors.length`)
  await until(b, `T&&T.fl==${floors - 1}&&T.st.done`, 480_000)
  await until(a, `T&&T.fl==${floors - 1}&&T.st.done`, 20_000)
  for (const page of [a, b]) await run(page, `clearInterval(farm);towerUp()`)
  for (const page of [a, b]) await until(page, `!T&&P.raids==1`)

  expect(problems).toEqual([])
})

test('with the service down La Docta plays solo with no error on screen', async ({ page }) => {
  const problems: string[] = []
  await page.routeWebSocket(/supabase/, (socket) => socket.close())
  await enter(page, 'Ana', problems)
  await page.waitForTimeout(5000)
  const x = await run<number>(page, 'me.x')
  await page.keyboard.down('ArrowRight')
  await page.waitForTimeout(800)
  await page.keyboard.up('ArrowRight')
  expect(await run<number>(page, 'me.x')).not.toBe(x)
  expect(await run<number>(page, 'Net.on')).toBe(0)
  await expect(page.locator('#nm')).toHaveText('Ana')
  await expect(page.locator('body')).not.toContainText(/error|undefined|NaN/i)
  expect(problems).toEqual([])
})
