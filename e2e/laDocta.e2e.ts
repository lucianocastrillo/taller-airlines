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

// Shift rolls: an enemy blow that lands during the roll does nothing, and a second roll waits for the cooldown.
test('a player rolls with Shift through an enemy hit, and waits for the cooldown', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `window.theFoe=mobs.filter(m=>m.st!='dead'&&m.a&&m.lv<=1&&!m.M.shoot&&!safeAt(m.x,m.z))[0]`)
  await placeAt(page, `free(theFoe.x+2,theFoe.z)`)
  // The enemy's blow lands next frame, from right where the player is heading.
  const blow = `{const f=me.a.face,d=me.roll||{x:-Math.sin(f),z:-Math.cos(f)};Object.assign(theFoe,{x:me.x+d.x,z:me.z+d.z,stun:0,wind:{t:0}});window.h0=P.hp}`
  await run(page, `me.inv=0;P.hp=D.mhp`)
  await run(page, blow)
  await page.waitForTimeout(300)
  expect(await run<number>(page, `P.hp-h0`)).toBeLessThan(0)

  await run(page, `P.hp=D.mhp;me.inv=0;window.start={x:me.x,z:me.z,f:me.a.face}`)
  await page.keyboard.press('Shift')
  await run(page, blow)
  await page.waitForTimeout(300)
  expect(await run<number>(page, `P.hp-h0`)).toBeGreaterThanOrEqual(0)
  // Standing still, it went backwards.
  expect(await run<number>(page, `Math.cos(Math.atan2(me.x-start.x,me.z-start.z)-start.f)`)).toBeLessThan(-0.9)

  // The cooldown shows on the button, and Shift does nothing until it ends.
  const rolls = await run<number>(page, `me.roN`)
  await page.waitForTimeout(200)
  expect(await run<number>(page, `parseFloat(document.querySelector('#sk [data-roll] u').style.height)`)).toBeGreaterThan(0)
  await page.keyboard.press('Shift')
  expect(await run(page, `[me.roN,!!me.roll]`)).toEqual([rolls, false])
  await until(page, `me.rcd==0&&document.querySelector('#sk [data-roll] u').style.height=='0%'`, 3_000)
  await page.keyboard.press('Shift')
  expect(await run<number>(page, `me.roN`)).toBeGreaterThan(rolls)
})

// From a spot just before a thin wall, and from the edge of the map, a roll stops short.
test('a roll never goes through a wall or off the map', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  // Rolls backwards toward +x from a spot, and returns where it ended.
  const rollFrom = async (spot: string) => {
    await run(page, `{const q=${spot};Object.assign(me,{x:q.x,z:q.z,path:[],tgt:null,rcd:0});me.a.face=-Math.PI/2;window.start=q}`)
    await page.waitForTimeout(100)
    await page.keyboard.press('Shift')
    await until(page, `!me.roll`, 3_000)
    return run<{ x: number; z: number; free: boolean; line: boolean }>(page, `({x:me.x,z:me.z,free:!blocked(me.x,me.z),line:lineFree(start,me)})`)
  }
  const wall = await run<{ x: number; z: number }>(page, `(()=>{for(let r=4;r<120;r++)for(let a=0;a<r*8;a++){const x=Math.floor(2+Math.cos(a/r/8*6.283)*r)+.5,z=Math.floor(8+Math.sin(a/r/8*6.283)*r)+.5;
    if(!blocked(x,z)&&!blocked(x+.5,z)&&blocked(x+1.5,z)&&!blocked(x+2.5,z)&&!blocked(x+3.5,z))return{x,z}}})()`)
  expect(wall).toBeTruthy()
  const past = await rollFrom(`({x:${wall.x},z:${wall.z}})`)
  expect(past).toMatchObject({ free: true, line: true })
  expect(past.x).toBeLessThan(wall.x + 1.5)

  const edge = await rollFrom(`(()=>{for(let z=W.gz+2;z<W.gz+W.gh-2;z++){const x=W.gx+W.gw-2.5;if(!blocked(x,z)&&!blocked(x+1,z))return{x,z}}})()`)
  expect(edge.free).toBe(true)
  expect(edge.x).toBeLessThanOrEqual(await run<number>(page, `W.gx+W.gw-1`))
})

// On a phone the roll has its own button, and the other player sees the roll.
test('a player on a phone rolls with the button, and another player sees it', async ({ page, browser, service, problems }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const phone = await context.newPage()
  for (const each of [page, phone]) await open(each, service, problems)
  await create(page, 'Beto')
  await create(phone, 'Ana')
  await until(page, `Net.list().some(a=>a.s?.n=='Ana'&&a.a)`)
  await run(phone, `me.a.face=0`)
  await run(page, `{const a=Net.list().find(a=>a.s.n=='Ana');window.ana=a;window.seen=0;const f=a.a.anim.bind(a.a);a.a.anim=(dt,mv)=>{if(a.a.roll&&!seen)seen=a.a.roll;f(dt,mv)}}`)
  const button = phone.locator('#sk [data-roll]')
  await expect(button).toBeVisible()
  await button.tap()
  expect(await run<number>(phone, `me.roN`)).toBe(1)
  // Standing still it was backwards, and Beto sees it that way.
  await until(page, `ana.s.ro==1&&seen==-1`)
  await context.close()
})

// A quiet street spot with free lines from 6 units behind to 14 ahead toward +x, 5 rows wide toward -z, and the street empty, so one enemy at a time can be watched.
const arena = `{for(const m of mobs)m.a?.dispose();mobs.length=0;P.heat=0;const q=(()=>{for(let r=4;r<160;r++)for(let a=0;a<r*8;a++){const x=Math.floor(2+Math.cos(a/r/8*6.283)*r)+.5,z=Math.floor(8+Math.sin(a/r/8*6.283)*r)+.5
  if(!safeAt(x-6,z)&&!safeAt(x,z)&&!safeAt(x+14,z)&&[-5,-4,-3,-2,-1,0,1].every(k=>lineFree({x:x-6,z:z+k},{x:x+14,z:z+k})))return{x,z}}})();Object.assign(me,{x:q.x,z:q.z,path:[],tgt:null,inv:0,rcd:0});me.a.face=Math.PI/2;window.spot=q}`
// One enemy of a kind at a distance toward +x, angry and ready to attack.
const foe = (kind: string, away: number) =>
  `{const m=mkMob('${kind}',1,spot.x+${away},spot.z,1);Object.assign(m,{x:spot.x+${away},z:spot.z,agg:1,cd:0});mobs.push(m);window.theFoe=m;window.told=0;window.cue=0;P.hp=D.mhp;window.h0=P.hp
    const t=txt;window.txt=(s,...a)=>{if(s=='!')told++;t(s,...a)}}`

// At Low quality on a phone, each kind of enemy shows a red mark on the ground and a "!" before it hurts
// (at the edge of the screen when the enemy is off it, as a motorbike often is on a phone held upright).
// Standing still, the attack lands; a roll on the phone button just before it lands takes no damage.
test('every street enemy winds up visibly before it hits, and a roll in time avoids it', async ({ browser, service, problems }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{OPT.q=0;resize()}`)
  // When the roll must start, a little before the blow lands, and where the player faces: the roll goes backwards,
  // away from the enemy, but out of the motorbike's lane, which is faster than a roll.
  const kinds: [string, number, string, number][] = [
    ['inspector', 1.5, `theFoe.wind&&theFoe.wind.t<.3`, Math.PI / 2],
    ['perro', 4.5, `theFoe.jump&&theFoe.jump.t>.1`, Math.PI / 2],
    ['moto', 8, `theFoe.ch&&dist(theFoe,me)<5`, 0],
    ['militar', 7, `shots.length&&Math.hypot(shots[0].m.position.x-me.x,shots[0].m.position.z-me.z)<4`, Math.PI / 2],
  ]
  for (const [kind, away, late, facing] of kinds) {
    for (const dodge of [false, true]) {
      await run(page, arena)
      await run(page, foe(kind, away))
      await until(page, `theFoe.wind`, 5_000)
      // The wind-up is on screen and nothing has landed yet.
      expect(await run(page, `[rings.some(r=>r.fill),P.hp==h0]`), kind).toEqual([true, true])
      await until(page, `told>0`, 2_000)
      if (dodge) {
        await page.waitForFunction(late, undefined, { timeout: 5_000, polling: 'raf' })
        await run(page, `me.a.face=${facing}`)
        await page.locator('#sk [data-roll]').tap()
        await page.waitForTimeout(1_200)
        expect(await run<boolean>(page, `P.hp<h0`), `${kind}, rolled`).toBe(false)
      } else await until(page, `P.hp<h0`, 4_000)
    }
  }
  await context.close()
})

// The dog flies through the air to where the player was, and the motorbike goes in a straight line.
test('a dog leaps and a motorbike charges in a straight line', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `${arena};me.inv=99`)
  await run(page, foe('perro', 4.5))
  await until(page, `theFoe.wind`, 5_000)
  const land = await run<{ x: number; z: number }>(page, `({x:theFoe.wind.x,z:theFoe.wind.z})`)
  await page.waitForFunction(`theFoe.jump&&theFoe.y>1`, undefined, { timeout: 3_000, polling: 'raf' })
  await page.waitForFunction(`!theFoe.jump`, undefined, { timeout: 3_000, polling: 'raf' })
  expect(await run<number>(page, `Math.hypot(theFoe.x-(${land.x}),theFoe.z-(${land.z}))`)).toBeLessThan(1)

  await run(page, arena + `;me.inv=99`)
  await run(page, foe('moto', 8))
  await until(page, `theFoe.wind`, 5_000)
  const line = await run<{ x: number; z: number; dx: number; dz: number }>(page, `({x:theFoe.x,z:theFoe.z,dx:theFoe.wind.dx,dz:theFoe.wind.dz})`)
  await page.waitForFunction(`theFoe.ch`, undefined, { timeout: 3_000, polling: 'raf' })
  await page.waitForFunction(`!theFoe.ch`, undefined, { timeout: 3_000, polling: 'raf' })
  const end = await run<{ x: number; z: number }>(page, `({x:theFoe.x,z:theFoe.z})`)
  const along = (end.x - line.x) * line.dx + (end.z - line.z) * line.dz
  const off = Math.abs((end.x - line.x) * line.dz - (end.z - line.z) * line.dx)
  expect(along).toBeGreaterThan(8)
  expect(off).toBeLessThan(0.3)
})

// A shield takes the number of front hits in data.js, breaks, and then the hits hurt.
test('a riot shield breaks after its hits and then the enemy takes damage', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `${arena};me.inv=99;{const c=calc;window.calc=()=>{c();D.crit=0};calc()}`)
  await run(page, foe('infante', 1.6))
  await until(page, `theFoe.a`, 3_000)
  const hits = await run<number>(page, `MOBS.infante.shield`)
  expect(hits).toBeGreaterThan(1)
  // Hits from the front, as the enemy faces the player.
  const hit = `{const m=theFoe;m.hp=m.mhp=1e6;m.stun=0;m.f=face(m,me);hitMob(m,1);[m.mhp-m.hp,m.a.shield.visible]}`
  for (let i = 1; i < hits; i++) expect(await run(page, hit), `hit ${i}`).toEqual([0, true])
  const [broke, shown] = await run<[number, boolean]>(page, hit)
  expect(broke).toBeGreaterThan(0)
  expect(shown).toBe(false)
  expect((await run<[number, boolean]>(page, hit))[0]).toBeGreaterThan(0)
})

// The soldier shoots, takes cover crouched (where hits do less), and comes out to shoot again.
test('a soldier takes cover after shooting and comes out to shoot again', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `${arena};me.inv=99;{const c=calc;window.calc=()=>{c();D.crit=0};calc()}`)
  await run(page, foe('militar', 7))
  await until(page, `theFoe.wind?.at`, 5_000)
  await until(page, `theFoe.a.duck`, 5_000)
  const hit = `{const m=theFoe;m.hp=m.mhp=1e6;m.sh=0;hitMob(m,1,{area:1});m.mhp-m.hp}`
  const covered = await run<number>(page, hit)
  await until(page, `!theFoe.cov&&!theFoe.a.duck`, 6_000)
  const open_ = await run<number>(page, hit)
  expect(covered).toBeLessThan(open_ * 0.5)
  await until(page, `theFoe.wind?.at`, 6_000)
})

test('a player opens the door of a house and walks in', async ({ page, service, problems }) => {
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
