import { expect, test as base, type Page } from '@playwright/test'
import { createStandIn, type StandIn } from '../src/live/standIn.ts'

// La Docta, the game in public/la-docta, from the menu to the first floor of a raid, alone and with two players.
// It is plain scripts, so the journeys read its globals by name (me, P, T, W, Net). They press the real keys and
// buttons, and only put the player where something is, because walking across the 3D city by keyboard would take minutes.
// The pages meet in the stand-in of the live part: none reaches Supabase. Fails on any uncaught error in the game.
const test = base.extend<{ service: StandIn; problems: string[] }>({
  service: async ({}, use) => use(createStandIn()),
  problems: async ({}, use) => {
    const problems: string[] = []
    await use(problems)
    expect(problems).toEqual([])
  },
})

// Its 3D runs at a sixth of its speed on the software renderer of headless Chromium, so on a Mac it draws on the GPU.
test.use({ launchOptions: { args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] } })

const run = <T>(page: Page, code: string) => page.evaluate<T>(code)
const until = (page: Page, code: string, timeout = 20_000) =>
  page.waitForFunction(code, undefined, { timeout, polling: 200 }).catch((error: Error) => Promise.reject(new Error(`Never true: ${code}\n${error.message}`)))

async function open(page: Page, service: StandIn, problems: string[]) {
  page.on('pageerror', (error) => problems.push(error.message))
  // Its fonts come from the internet; without them it draws with the fallback, and the journeys do not depend on the network.
  const site = new URL(test.info().project.use.baseURL!).origin
  await page.route((url) => url.origin !== site, (route) => route.abort())
  await page.routeWebSocket(/supabase/, (socket) => {
    const connection = service.connect((text) => socket.send(text), () => socket.close())
    socket.onMessage((message) => connection.receive(String(message)))
    socket.onClose(() => connection.close())
    page.on('close', connection.close)
  })
  await page.goto('la-docta/')
  await until(page, `!document.querySelector('#load')&&document.querySelector('#menu button')`, 60_000)
}

// From the menu: a name, a class and a color, and out to the street.
async function create(page: Page, name: string, kind = 'Pesado') {
  await page.getByRole('button', { name: 'Jugar' }).click()
  await page.getByLabel('Apodo').fill(name)
  await page.getByRole('button', { name: new RegExp(`^${kind}`) }).click()
  await page.getByRole('button', { name: 'Color #c8322f' }).first().click()
  await page.getByRole('button', { name: 'Salir a la calle' }).click()
  await expect(page.locator('#nm')).toHaveText(name)
}

// Puts the player at a spot, as if they had walked there, and waits for the game to see what is near.
async function placeAt(page: Page, spot: string) {
  await run(page, `{const q=${spot};me.x=q.x;me.z=q.z;me.path=[];me.tgt=null}`)
  await page.waitForTimeout(300)
}

// Clicks the ground at a spot, as a player does to walk there.
async function clickGround(page: Page, spot: string) {
  const { x, y } = await run<{ x: number; y: number }>(page, `{const q=${spot};proj(q.x,.15,q.z)}`)
  await page.mouse.click(x, y)
}

// Strong enough for Los Túneles (level 5) and to get through a floor quickly. It checks the floors, not the balance.
const strong = `{let g;do g=mkGear(40,3);while(g.slot!='arma');g.up=9;P.eq.arma=g;P.lvl=Math.max(P.lvl,5);P.st.agu=400;calc();P.hp=D.mhp;rebuild()}`

test('a player creates a character, and it is there after a reload', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana', 'Skater')
  expect(await run(page, `[P.name,P.cls,P.look.hood,P.lvl,mode]`)).toEqual(['Ana', 'skater', '#c8322f', 1, 'play'])
  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await expect(page.locator('#nm')).toHaveText('Ana')
  expect(await run(page, `P.cls`)).toBe('skater')
})

test('a player fights a gang member in the street and wins experience', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  const foe = `mobs.filter(m=>m.st!='dead'&&m.a&&m.lv<=1&&!safeAt(m.x,m.z)).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z))[0]`
  await run(page, `window.theFoe=${foe}`)
  await placeAt(page, `free(theFoe.x+2,theFoe.z)`)
  // Space picks the nearest enemy, and the player walks to it and hits it until it falls.
  await page.locator('canvas').first().focus()
  for (let i = 0; i < 30 && !(await run(page, `theFoe.st=='dead'`)); i++) {
    if (!(await run(page, `me.tgt`))) await page.keyboard.press(' ')
    await page.waitForTimeout(1000)
  }
  expect(await run(page, `theFoe.st`)).toBe('dead')
  expect(await run(page, `me.dead`)).toBeFalsy()
  expect(await run<number>(page, `P.xp`)).toBeGreaterThan(0)
})

// Light, heavy and critical hits each freeze the action for their own time, push the enemy back, shake the camera and sound different.
test('light, heavy and critical hits each have their own weight', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{window.theFoe=mobs.find(m=>m.st!='dead'&&m.a&&!m.M.boss&&!m.M.obj&&!safeAt(m.x,m.z));window.sounds=[];const fx=AU.fx.bind(AU);AU.fx=k=>{sounds.push(k);fx(k)}}`)
  const hit = (mult: number, crit: number) =>
    run<{ stop: number; push: number; shake: number; sound: string }>(page, `{const m=theFoe;m.hp=m.mhp=1e9;m.st='idle';me.x=m.x+1;me.z=m.z;me.shake=0;HS=0;const c=D.crit;D.crit=0;
      const x=m.x,z=m.z;hitMob(m,${mult},{crit:${crit}});D.crit=c;({stop:HS,push:Math.hypot(m.x-x,m.z-z),shake:me.shake,sound:sounds.at(-1)})}`)
  const light = await hit(1.12, 0), heavy = await hit(2.8, 0), crit = await hit(1.12, 1)
  for (const { stop } of [light, heavy, crit]) {
    expect(stop).toBeGreaterThanOrEqual(0.04)
    expect(stop).toBeLessThanOrEqual(0.09)
  }
  expect(light.stop).toBeLessThan(heavy.stop)
  expect(heavy.stop).toBeLessThan(crit.stop)
  expect(light.push).toBeGreaterThan(0)
  expect(crit.push).toBeGreaterThan(light.push)
  expect(light.shake).toBeGreaterThan(0)
  expect(crit.shake).toBeGreaterThan(light.shake)
  expect(new Set([light.sound, heavy.sound, crit.sound]).size).toBe(3)
  // With the camera shake turned off, a hit still freezes and pushes but the camera stays still.
  await run(page, `OPT.shake=0`)
  expect((await hit(1.12, 1)).shake).toBe(0)
})

// Each weapon chains three hits when attack is pressed in time; the third lands heavy, and a late press starts over.
test('each of the six weapons has a three-hit combo with its own swing', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{window.theFoe=mobs.find(m=>m.st!='dead'&&m.a&&!m.M.boss&&!m.M.obj&&!safeAt(m.x,m.z));window.sounds=[];const fx=AU.fx.bind(AU);AU.fx=k=>{sounds.push(k);fx(k)}}`)
  // No critical hits here: the game recalculates the stats every second, so crit is turned off in calc itself.
  await run(page, `{const c=calc;window.calc=()=>{c();D.crit=0};calc()}`)
  const weapons = ['Bate', 'Cadena', 'Tabla', 'Llave cruz', 'Aerosol', 'Micrófono']
  // Presses attack once; late=1 presses after the window has closed.
  const press = async (late = 0) => {
    const step = await run<number>(page, `{sounds.length=0;const m=theFoe;m.hp=m.mhp=1e9;m.st='idle';me.x=m.x+1;me.z=m.z;me.acd=${late ? '-COMBO_WIN-.1' : '0'};basic(m);me.cb}`)
    await page.waitForTimeout(400)
    // The first hit sound is the target's; the others are the splash on whoever stands next to it.
    return { step, sound: await run<string>(page, `sounds.find(k=>['light','heavy','crit'].includes(k))`) }
  }
  const poses = new Set<string>()
  for (const name of weapons) {
    await run(page, `{const g=mkGear(1,1);g.slot='arma';g.b=g.n='${name}';P.eq.arma=g;calc();rebuild()}`)
    const hits = [await press(1), await press(), await press()]
    expect(hits.map((h) => h.step), name).toEqual([0, 1, 2])
    expect(hits.map((h) => h.sound), name).toEqual(['light', 'light', 'heavy'])
    expect((await press()).step, name).toBe(0)
    expect((await press(1)).step, `${name}, late`).toBe(0)
    // Halfway through each hit, the arms and body are posed differently for every weapon and every hit.
    for (const n of [0, 1, 2])
      poses.add(await run<string>(page, `{const A=me.a;A.ck=${n};A.atk=.5;A.anim(0,0);[A.armR.rotation.x,A.armR.rotation.y,A.armR.rotation.z,A.armL.rotation.x,A.body.position.y,A.body.rotation.y].map(v=>v.toFixed(2)).join()}`))
  }
  expect(poses.size).toBe(18)
  // Each row of COMBO adds up to three plain hits, so the combo deals the same total damage as before.
  expect(await run(page, `Object.keys(COMBO).sort().join()==Object.values(WTYPE).sort().join()&&Object.values(COMBO).every(r=>r.length==3&&Math.abs(r[0]+r[1]+r[2]-3)<1e-9)`)).toBe(true)
})

test('a player opens the door of a house and walks in',async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `window.theDoor=W.doors.find(d=>d.r.k=='casa'&&!d.lock&&!d.open)`)
  // Outside, in front of the door.
  const out = `(()=>{const r=theDoor.r,o=1.1;return theDoor.hz?{x:theDoor.x,z:theDoor.z<(r.z0+r.z1)/2?r.z0-o:r.z1+o}:{x:theDoor.x<(r.x0+r.x1)/2?r.x0-o:r.x1+o,z:theDoor.z}})()`
  await placeAt(page, out)
  expect(await run(page, `me.near?.t`)).toBe('Abrir puerta')
  await page.keyboard.press('e')
  await until(page, `theDoor.open`)
  await clickGround(page, `({x:(theDoor.r.x0+theDoor.r.x1)/2,z:(theDoor.r.z0+theDoor.r.z1)/2})`)
  await until(page, `me.room==theDoor.r`, 15_000)
})

test('a player sits at a table in a bar and stands up', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `window.theSeat=W.seats.find(s=>!s.tk&&roomAt(s.x,s.z)?.k=='bar')`)
  await placeAt(page, `({x:theSeat.x+Math.sin(theSeat.f)*.8,z:theSeat.z+Math.cos(theSeat.f)*.8})`)
  expect(await run(page, `[me.room?.k,me.near?.t]`)).toEqual(['bar', 'Sentarse'])
  await page.keyboard.press('e')
  await until(page, `me.seat==theSeat&&me.a.pose=='sit'`)
  await until(page, `me.near?.t=='Levantarse'`)
  await page.keyboard.press('e')
  await until(page, `!me.seat&&me.a.pose=='idle'`)
})

// Talks to El Topo and enters Los Túneles with the button of his window.
async function enterRaid(page: Page, button: string) {
  await placeAt(page, `free(-13.5,4.6)`)
  expect(await run(page, `me.near?.t`)).toBe('Hablar con El Topo')
  await page.keyboard.press('e')
  await expect(page.locator('#wt')).toHaveText('Los Túneles')
  await page.getByRole('button', { name: button }).first().click()
  await until(page, `T&&T.rk=='tuneles'&&T.fl==0`)
}

// F fights on its own until the floor is clean, and F again stops it.
async function clearFloor(page: Page) {
  await page.keyboard.press('f')
  await until(page, `T.st.done`, 150_000)
  await stopFighting(page)
}

// Fighting on its own may already have stopped by itself.
async function stopFighting(page: Page) {
  if (await run(page, `me.auto`)) await page.keyboard.press('f')
}

// Clicks toward the lift, a few steps at a time so the spot is in view, and presses E there.
async function goUp(page: Page) {
  for (let i = 0; i < 15 && !(await run(page, `me.near?.k=='lift'`)); i++) {
    await clickGround(page, `(()=>{const dx=RX-me.x,dz=1.5-RH-me.z,k=Math.min(1,6/Math.hypot(dx,dz));return{x:me.x+dx*k,z:me.z+dz*k}})()`)
    await page.waitForTimeout(1000)
  }
  expect(await run(page, `me.near?.t`)).toBe('Subir al piso 2')
  await page.keyboard.press('e')
}

test('a player finishes the first floor of Los Túneles and goes up', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, strong)
  await enterRaid(page, 'Entrar')
  await clearFloor(page)
  await goUp(page)
  await until(page, `T.fl==1&&!T.st.done`)
  expect(await run(page, `me.dead`)).toBeFalsy()
})

test('two players in a band enter Los Túneles together and go up from the first floor', async ({ page, browser, service, problems }) => {
  const context = await browser.newContext()
  const other = await context.newPage()
  for (const each of [page, other]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(other, 'Beto')
  await until(page, `Net.list().some(a=>a.s?.n=='Beto')`)
  await until(other, `Net.list().some(a=>a.s?.n=='Ana')`)

  // Ana invites Beto to her band from the people window, and he accepts.
  await page.keyboard.press('g')
  await page.getByRole('button', { name: 'A la banda' }).click()
  await page.keyboard.press('Escape')
  await other.locator('#ask [data-a=yes]').click()
  await until(page, `Net.mates().length==1`)

  for (const each of [page, other]) await run(each, strong)
  await enterRaid(page, 'Entrar')
  await enterRaid(other, 'Entrar con la banda')
  await until(page, `mates().length==1`)
  expect(await run(other, `isHost()`)).toBe(false)

  // Both fight; the enemies are Ana's, and Beto's hits reach them.
  for (const each of [page, other]) await each.keyboard.press('f')
  await until(other, `Object.keys(T.dmg).length>0`, 60_000)
  for (const each of [page, other]) await until(each, `T.st.done`, 150_000)
  for (const each of [page, other]) await stopFighting(each)
  // When one goes through the lift, both go.
  await goUp(page)
  for (const each of [page, other]) await until(each, `T&&T.fl==1`)
  await context.close()
})
