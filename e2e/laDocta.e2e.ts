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

async function open(page: Page, service: StandIn, problems: string[], path = 'la-docta/') {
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
  await page.goto(path)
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
  await run(page, `window.theFoe=${foe};0`)
  // Level-1 enemies stand in packs of three to six, and a whole pack joining in kills a new player in seconds.
  // The fight is one against one, so the foe and its home are moved to open street with nobody within 15 steps.
  await run(page, `{const m=theFoe,open=(x,z)=>!blocked(x,z)&&!safeAt(x,z);let p;
    for(let r=15;!p;r+=3)for(let a=0;a<6.28&&!p;a+=.2){const q={x:m.x+Math.cos(a)*r,z:m.z+Math.sin(a)*r};if(open(q.x,q.z)&&open(q.x+2,q.z)&&!mobs.some(o=>o!=m&&o.st!='dead'&&dist(o,q)<15))p=q}
    m.x=m.hx=p.x;m.z=m.hz=p.z}`)
  await placeAt(page, `free(theFoe.x+2,theFoe.z)`)
  // Space picks the nearest enemy, and the player walks to it and hits it until it falls.
  await page.locator('canvas').first().focus()
  for (let i = 0; i < 30 && !(await run(page, `theFoe.st=='dead'`)); i++) {
    if (!(await run(page, `!!me.tgt`))) await page.keyboard.press(' ')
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
  await run(page, `window.theFoe=mobs.filter(m=>m.st!='dead'&&m.a&&m.lv<=1&&!m.M.shoot&&!safeAt(m.x,m.z))[0];0`)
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
  await run(page, `window.theDoor=W.doors.find(d=>d.r.k=='casa'&&!d.lock&&!d.open);0`)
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
  await run(page, `window.theSeat=W.seats.find(s=>!s.tk&&roomAt(s.x,s.z)?.k=='bar');0`)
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

// Clicks toward the lift, a few steps at a time so the spot is in view, and presses E there. On the last floor it is the way out.
async function goUp(page: Page, to: number | string = 2) {
  for (let i = 0; i < 15 && !(await run(page, `me.near?.k=='lift'`)); i++) {
    await clickGround(page, `(()=>{const dx=RX-me.x,dz=1.5-RH-me.z,k=Math.min(1,6/Math.hypot(dx,dz));return{x:me.x+dx*k,z:me.z+dz*k}})()`)
    await page.waitForTimeout(1000)
  }
  expect(await run(page, `me.near?.t`)).toBe(typeof to == 'string' ? to : `Subir al piso ${to}`)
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

// Raid bosses: three phases each, at 2/3 and 1/3 of their health, with a different mechanic in each (FASES in data.js).
// The journeys go straight to El Fisura Mayor's floor with towerStart, the same call as the raid window's buttons.
const fisuraMayor = (id: string) => `{let g;do g=mkGear(40,3);while(g.slot!='arma');g.up=9;P.eq.arma=g;P.lvl=Math.max(P.lvl,16);calc();P.hp=D.mhp;rebuild();towerStart('${id}',16,0,4,0,'galpon')}`
// Clears the floor's waves until the boss comes out, and keeps the player from dying meanwhile.
async function bossOut(page: Page) {
  for (let i = 0; i < 60 && !(await run(page, `T.st.ph>=0`)); i++) {
    await run(page, `{me.inv=99;for(const m of mobs)if(m.rd&&!m.M.boss&&m.st!='dead'){m.hp=0;killMob(m)}}`)
    await page.waitForTimeout(500)
  }
  await until(page, `T.st.ph==0&&mobs.some(m=>m.rd&&m.M.boss&&m.a)`)
}
const boss = `mobs.find(m=>m.rd&&m.M.boss&&m.st!='dead')`

test('every raid boss has three phases, each with its own mechanic, not only more health', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, fisuraMayor('solo'))
  await bossOut(page)
  // Every boss of the five raids has three phases with three different mechanics.
  const bosses = await run<string[]>(page, `[...new Set(Object.values(RAIDS).flatMap(r=>r.fl.map(f=>f.boss)).filter(Boolean))]`)
  expect(bosses.sort()).toEqual(['capataz', 'entrenador', 'jefa', 'mayor', 'mellizo', 'muro', 'patron', 'pelada', 'sargento'])
  // And each mechanic does something different on the floor: what it marks, gasses, calls or where the boss goes.
  const marks = await run<Record<string, string[]>>(page, `(()=>{const F=RD.floors[T.fl],b=${boss},home={x:b.x,z:b.z},out={}
    for(const k of Object.keys(FASES))out[k]=FASES[k].map(f=>{T.ao.length=0;b.dash=null;b.x=home.x;b.z=home.z;const n=mobs.length;me.x=RX+9;me.z=6
      bossAct(b,f[2],[{id:Net.id,x:me.x,z:me.z,ok:1}],F,[]);const s=JSON.stringify([T.ao.map(a=>[a[3],a[5]]),mobs.length-n,b.dash?b.dash.j?'salto':'carga':0])
      for(const m of mobs.slice(n)){m.hp=0;killMob(m)}return s});T.ao.length=0;b.dash=null;return out})()`)
  for (const k of bosses) expect(new Set(marks[k]).size, k).toBe(3)

  // In play the phase follows its health, the HUD and a banner say which one, and the boss does that phase's thing.
  await expect(page.locator('#rh p')).toContainText('El Fisura Mayor · Fase 1 de 3')
  await until(page, `T.ao.some(a=>a[3]==60)`, 30_000) // Pisotón: one big blast around him
  await run(page, `{const b=${boss};b.hp=b.mhp*.6}`)
  await until(page, `T.st.ph==1`)
  await expect(page.locator('#bn')).toContainText('Fase 2 de 3')
  await expect(page.locator('#bn')).toContainText('Turbina')
  await run(page, `{const b=${boss};b.hp=b.mhp*.3}`)
  await until(page, `T.st.ph==2`)
  await expect(page.locator('#bn')).toContainText('Fase 3 de 3')
  const from = await run<{ x: number; z: number }>(page, `(({x,z})=>({x,z}))(${boss})`)
  await until(page, `${boss}.dash`, 30_000) // ¡CULIAAADOOO!: he charges across the floor
  await page.waitForTimeout(1500)
  const to = await run<{ x: number; z: number }>(page, `(({x,z})=>({x,z}))(${boss})`)
  expect(Math.hypot(to.x - from.x, to.z - from.z)).toBeGreaterThan(3)
  // Healing does not take a phase back.
  await run(page, `{const b=${boss};b.hp=b.mhp}`)
  await page.waitForTimeout(500)
  expect(await run(page, `T.st.ph`)).toBe(2)
})

test('El Fisura Mayor is several times the size of a player at every quality', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, fisuraMayor('solo'))
  await bossOut(page)
  for (const q of [0, 1, 2]) {
    await run(page, `{OPT.q=${q};resize()}`)
    await page.waitForTimeout(400)
    const ratio = await run<number>(page, `(()=>{const h=o=>new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y;return h(${boss}.a.body)/h(me.a.body)})()`)
    expect(ratio, `quality ${q}`).toBeGreaterThan(4)
  }
  // The camera pulls back so he fits, and his name sits over his head.
  expect(await run(page, `T.huge`)).toBe(true)
  const head = await run<{ label: number; top: number }>(page, `(()=>{const b=${boss},y=new THREE.Box3().setFromObject(b.a.body).max.y;return{label:proj(b.x,b.M.tall,b.z).y,top:proj(b.x,y,b.z).y}})()`)
  expect(head.label).toBeLessThan(head.top)
})

test('two players in a raid see the same boss phase at the same time', async ({ page, browser, service, problems }) => {
  test.setTimeout(150_000)
  const context = await browser.newContext()
  const other = await context.newPage()
  for (const each of [page, other]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(other, 'Beto')
  await until(page, `Net.list().some(a=>a.s?.n=='Beto')`)
  await page.keyboard.press('g')
  await page.getByRole('button', { name: 'A la banda' }).click()
  await page.keyboard.press('Escape')
  await other.locator('#ask [data-a=yes]').click()
  await until(page, `Net.mates().length==1`)

  await run(page, fisuraMayor('banda'))
  // Beto joins as "Entrar con la banda" does: the leader's raid, level, difficulty and floor.
  await until(other, `Net.mates().some(a=>a.s.i)`)
  await run(other, `{let g;do g=mkGear(40,3);while(g.slot!='arma');P.eq.arma=g;P.lvl=16;calc();P.hp=D.mhp;rebuild();const a=Net.mates().find(a=>a.s.i);towerStart(a.s.i[0],a.s.i[4],a.s.i[5],a.s.i[1],0,RK[a.s.i[6]])}`)
  await until(page, `mates().length==1`)
  expect(await run(other, `isHost()`)).toBe(false)
  await run(other, `setInterval(()=>{if(T)me.inv=99},200)`)
  await bossOut(page)
  await until(other, `T.st.ph==0`)
  await expect(other.locator('#rh p')).toContainText('El Fisura Mayor · Fase 1 de 3')

  // Ana's hits take him to the next phase; Beto sees it within a moment, with the same banner.
  for (const [hp, ph, name] of [[0.6, 1, 'Turbina'], [0.3, 2, 'CULIAAADOOO']] as const) {
    await run(page, `{const b=${boss};b.hp=b.mhp*${hp}}`)
    await until(page, `T.st.ph==${ph}`)
    const seen = Date.now()
    await until(other, `T.st.ph==${ph}`, 3000)
    expect(Date.now() - seen).toBeLessThan(2000)
    for (const each of [page, other]) {
      await expect(each.locator('#bn')).toContainText(`Fase ${ph + 1} de 3`)
      await expect(each.locator('#bn')).toContainText(name)
      await expect(each.locator('#rh p')).toContainText(`Fase ${ph + 1} de 3`)
    }
  }
  await context.close()
})

// Balance: a level 10 player of each class, with 45 points in its main stat, a full set of common level 10 gear and the
// five skills it has learned by then in its bar,
// against a group of 4 level 10 enemies from Nueva Córdoba, in an open street with no one else around.
const level10 = `{const C=CLASSES[P.cls];P.lvl=10;P.xp=0;P.pts=0;P.st={...C.st};P.st[C.main]+=45;P.it={};P.heat=0;P.bar=[0,1,2,5,6]
  for(const slot of['arma','gorra','buzo','pant','zapas','cadena']){const b=slot=='arma'?Object.keys(WTYPE).find(k=>WTYPE[k]==C.w):GEAR[slot][0];P.eq[slot]={id:slot,slot,b,n:b,q:0,lv:10,up:0,c:'#3a3742'}}
  calc();P.hp=D.mhp;P.mp=D.mmp;rebuild()}`
// A spot in the street where 10 units all around are open, and the group around it, 6 units away.
const brawl = `{for(const m of mobs)m.a?.dispose();mobs.length=0;const open=(x,z)=>[-9,-6,-3,0,3,6,9].every(k=>lineFree({x:x-10,z:z+k},{x:x+10,z:z+k})&&lineFree({x:x+k,z:z-10},{x:x+k,z:z+10}))&&![[0,0],[12,0],[-12,0],[0,12],[0,-12]].some(([a,b])=>safeAt(x+a,z+b))
  const q=(()=>{for(let r=4;r<260;r+=2)for(let a=0;a<r*4;a++){const x=Math.floor(2+Math.cos(a/r/4*6.283)*r)+.5,z=Math.floor(8+Math.sin(a/r/4*6.283)*r)+.5;if(open(x,z))return{x,z}}})()
  Object.assign(me,{x:q.x,z:q.z,path:[],tgt:null,inv:0,rcd:0,cds:Array(11).fill(0)})
  ;['urbano','jujeno','sureno','cordobes'].forEach((k,i)=>{const x=q.x+Math.cos(i*1.571)*6,z=q.z+Math.sin(i*1.571)*6,m=mkMob(k,10,x,z,1);Object.assign(m,{x,z,agg:1});mobs.push(m)});window.t0=time}`
// Playing well: dodges every blow it sees coming (a roll, or a few steps back while the roll waits), uses the skills of its bar
// when they reach someone (the heal only when hurt) and otherwise hits the closest enemy. No food or drinks.
const playWell = `window.bot=setInterval(()=>{if(me.dead||me.roll||me.dash)return;const f=mobs.filter(m=>m.st!='dead'&&m.a);if(!f.length)return
  const t=f.filter(m=>m.wind&&!m.wind.at&&m.wind.t<.22&&dist(m,me)<m.M.r+1.4);if(t.length){let x=0,z=0;for(const m of t){x+=me.x-m.x;z+=me.z-m.z}const l=Math.hypot(x,z)||1
    if(me.rcd<=0){me.dv={x:x/l,z:z/l};roll()}else{me.tgt=null;me.path=[{x:me.x+x/l*3,z:me.z+z/l*3}]}return}
  for(const i of[...P.bar].reverse()){const s=skill(i);if(P.lvl<s.lv||me.cds[i]>0||P.mp<s.mp)continue;if(s.k=='heal'?P.hp<D.mhp*.6:s.k=='buff'||near(s.k=='hit'||s.k=='dash'||s.k=='leap'?3:s.r||4).length){cast(i);return}}
  if((!me.tgt||me.tgt.st=='dead')&&!me.path.length)me.tgt=closest(40)},50)`
// Standing still: never moves, rolls or uses a skill; it only hits back whoever is within reach.
const standStill = `window.bot=setInterval(()=>{if(me.dead)return;me.path=[];me.tgt=null;if(me.acd<=0){const m=closest(D.range+1);if(m)basic(m)}},50)`
const outcome = `(()=>{const left=mobs.filter(m=>m.st!='dead').length;return me.dead||P.hp<=0?{won:false,left,s:Math.round(time-t0)}:left?null:{won:true,hp:Math.round(P.hp/D.mhp*100),s:Math.round(time-t0)}})()`

for (const kind of ['Pesado', 'Grafitero', 'MC', 'Skater']) {
  test(`balance: a level 10 ${kind} beats 4 equal-level enemies by playing well, and loses standing still`, async ({ page, browser, service, problems }) => {
    test.setTimeout(240_000)
    const context = await browser.newContext()
    const other = await context.newPage()
    for (const each of [page, other]) await open(each, service, problems)
    await create(page, 'Ana', kind)
    await create(other, 'Beto', kind)
    const fight = async (each: Page, bot: string) => {
      await run(each, level10)
      await run(each, brawl)
      await until(each, `!me.safe`)
      await run(each, bot)
      const handle = await each.waitForFunction(outcome, undefined, { timeout: 180_000, polling: 200 })
      await run(each, `clearInterval(bot)`)
      return handle.jsonValue()
    }
    const [well, still] = await Promise.all([fight(page, playWell), fight(other, standStill)])
    console.log(kind, 'well', JSON.stringify(well), 'still', JSON.stringify(still))
    expect(well).toMatchObject({ won: true })
    expect(still).toMatchObject({ won: false })
    await context.close()
  })
}

// (a) Every class has ten skills and a level 15 ultimate, and the skill window places them. A new skill goes into the bar by
// itself in the last slot of a skill not learned yet. In the window a player picks a learned skill and puts it in a slot with
// a key or a tap; unlearned ones cannot be picked. The keys and buttons then cast it, the choice stays after a reload, and
// the window fits a phone held upright with big slots.
test('every class has ten skills and an ultimate, and the skill window puts any learned one in any slot, by key and by tap, and keeps it', async ({ page, service, problems }) => {
  await open(page, service, problems)
  const shape = await run(page, `Object.values(CLASSES).map(c=>[c.sk.map(s=>s.lv).join(),c.sk.filter(s=>s.lv<=10).length,c.sk.every(s=>s.u.length==2&&s.u.every(u=>u.n&&u.d&&Object.keys(u.x).some(k=>JSON.stringify(u.x[k])!==JSON.stringify(s[k])))),c.sk[10].k,c.sk[10].cd>=60])`)
  // The first five keep the index and level they had, so saved upgrade and bar choices still point to the same skill.
  expect(shape).toEqual(Array(4).fill(['1,3,6,12,20,4,9,17,28,40,15', 5, true, 'ult', true]))
  await create(page, 'Ana')
  expect(await run(page, `{P.lvl=3;P.xp=0;gainXp(need(3));[P.lvl,P.bar]}`)).toEqual([4, [0, 1, 2, 3, 5]])
  expect(await run(page, `{gainXp(need(4)+need(5)+need(6)+need(7)+need(8));[P.lvl,P.bar]}`)).toEqual([9, [0, 1, 2, 6, 5]])

  // The level-ups above queue the level 5 close-up; skip it so the keys reach the game.
  await run(page, `{me.cq=0;cineEnd();P.lvl=15;P.bar=[0,1,2,3,4];calc();P.mp=D.mmp}`)
  await run(page, arena)
  await until(page, `!me.safe`)
  await run(page, `{const m=mkMob('urbano',15,spot.x+2,spot.z,1);Object.assign(m,{x:spot.x+2,z:spot.z,stun:999,hp:1e7,mhp:1e7});mobs.push(m);window.theFoe=m;me.tgt=m}`)
  await page.keyboard.press('k')
  await expect(page.locator('#wt')).toHaveText('Habilidades')
  // Avalancha is learned at 28: it shows its level and cannot be picked.
  await expect(page.locator('[data-a=skpick][data-v="8"]')).toBeDisabled()
  await expect(page.locator('[data-a=skpick][data-v="8"]')).toContainText('Se aprende en el nivel 28')
  await expect(page.locator('[data-a=skpick][data-v="5"]')).toContainText('Combo:')
  await page.locator('[data-a=skpick][data-v="5"]').click()
  await page.keyboard.press('z')
  await page.locator('[data-a=skpick][data-v="10"]').click()
  await page.getByRole('button', { name: 'Terremoto en la Cañada en X' }).click()
  await expect(page.locator('.skb')).toContainText('Terremoto en la Cañada')
  await page.keyboard.press('Escape')
  expect(await run(page, `P.bar`)).toEqual([0, 1, 2, 5, 10])
  await expect(page.locator('#sk [data-s="3"]')).toHaveAttribute('aria-label', 'Cabezazo')

  await run(page, `{P.mp=D.mmp;window.hp0=theFoe.hp}`)
  await page.keyboard.press('z')
  await until(page, `me.cds[5]>0&&theFoe.hp<hp0`)
  expect(await run(page, `me.cds[3]`)).toBe(0)
  await run(page, `{me.cds[5]=0;P.mp=D.mmp;window.hp0=theFoe.hp}`)
  await page.locator('#sk [data-s="3"]').click()
  await until(page, `me.cds[5]>0&&theFoe.hp<hp0`)
  await run(page, `{P.mp=D.mmp;window.hp0=theFoe.hp}`)
  await page.keyboard.press('x')
  await until(page, `me.cds[10]>=60&&theFoe.hp<hp0&&SKX.fired[10]>0`)

  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  expect(await run(page, `P.bar`)).toEqual([0, 1, 2, 5, 10])
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('#m-skills').click()
  await expect(page.locator('#wt')).toHaveText('Habilidades')
  const boxes = await page.locator('.skb button').evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map((r) => [r.left >= 0 && r.right <= 390, r.height >= 48 && r.width >= 48]))
  expect(boxes).toEqual(Array(5).fill([true, true]))
})

// (b) Every skill, the ultimate and the two combos of each class, cast at the top level next to a sturdy enemy: each one draws
// its own effect with no console error, the ultimate shows its full-screen moment and a nearby friend sees it, and each
// set-up skill leaves its mark for the other skill to cash in (a zone keeps marking whoever stays in it).
test('every skill, ultimate and combination of every class casts with no error and spawns its effect', async ({ page, browser, service, problems }) => {
  test.setTimeout(150_000)
  const context = await browser.newContext()
  const friend = await context.newPage()
  for (const each of [page, friend]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(friend, 'Beto')
  await run(page, arena)
  await until(page, `!me.safe`)
  const spot = await run<{ x: number; z: number }>(page, `spot`)
  await run(friend, `{me.x=${spot.x - 3};me.z=${spot.z};me.path=[]}`)
  const result = await run(page, `(async()=>{const wait=t=>new Promise(r=>setTimeout(r,t)),out=[],foe=()=>{for(const m of mobs)m.a?.dispose();mobs.length=0;zonesFx.length=0;const m=mkMob('urbano',40,spot.x+2,spot.z,1);Object.assign(m,{x:spot.x+2,z:spot.z,stun:999,hp:1e9,mhp:1e9});mobs.push(m);me.tgt=m;return m},
    ready=()=>{Object.assign(me,{x:spot.x,z:spot.z,path:[],dash:null});me.cds.fill(0);P.mp=1e6;P.hp=D.mhp}
    for(const c of Object.keys(CLASSES)){P.cls=c;P.lvl=40;calc();const C=CLASSES[c].sk
      for(let i=0;i<C.length;i++){foe();ready();const f=SKX.fired[i]||0;cast(i);await wait(C[i].k=='ult'?400:700);const u=C[i].k=='ult'?!document.querySelector('#ult').hidden&&SKX.zoom>0:true;await wait(300);out.push([c,i,(SKX.fired[i]||0)>f&&u])}
      for(const s of C.filter(s=>s.mk)){const i=C.indexOf(s),j=C.findIndex(o=>o.pay?.mk==s.mk),m=foe();ready();cast(i);await wait(s.k=='zone'?1300:900);const marked=m.mk?.k==s.mk;Object.assign(m,{x:spot.x+2,z:spot.z});ready();const n=SKX.combos;cast(j);await wait(900);out.push([c,s.mk,marked&&SKX.combos>n&&(s.k=='zone'||!m.mk)])}}
    return out.filter(r=>!r[2])})()`)
  expect(result).toEqual([])
  await until(friend, `LOG.some(l=>JSON.stringify(l).includes('Ana tiró'))`)
  await context.close()
})

// Cadenazo reaches 4.6 units plus the enemy's size; its "Cadena larga" upgrade reaches 6.4. An enemy held still at 6 units
// is out of reach until the player picks that upgrade in the skill window; the choice stays after a reload.
test('a player picks an upgrade for a skill, it changes what the skill does, and it is saved', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{P.lvl=10;P.mp=999;calc();P.mp=D.mmp}`)
  await run(page, arena)
  await until(page, `!me.safe`)
  await run(page, `{const m=mkMob('urbano',10,spot.x+6,spot.z,1);Object.assign(m,{x:spot.x+6,z:spot.z,stun:999});mobs.push(m);window.theFoe=m}`)
  const cadenazo = async () => {
    await run(page, `{me.cds[1]=0;P.mp=D.mmp;window.hp0=theFoe.hp}`)
    await page.keyboard.press('2')
    await until(page, `me.cds[1]>0`)
    await page.waitForTimeout(300)
    return run<boolean>(page, `theFoe.hp<hp0`)
  }
  expect(await cadenazo()).toBe(false)

  await page.keyboard.press('k')
  await expect(page.getByRole('button', { name: /^Cadena larga/ })).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: /^Cadena larga/ }).click()
  await expect(page.getByRole('button', { name: /^Cadena larga/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: /^Cadena pesada/ })).toHaveAttribute('aria-pressed', 'false')
  // Skills not learned yet show their upgrades, but they cannot be picked.
  await expect(page.getByRole('button', { name: /^Sismo/ })).toBeDisabled()
  await page.keyboard.press('Escape')
  expect(await cadenazo()).toBe(true)

  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  expect(await run(page, `[P.up[1],skill(1).r]`)).toEqual([0, 6.4])
})

// A character saved before skills had upgrades or a bar: no "up" or "bar" field, and only three cooldowns in mind. At level 20
// it loads with no error, has its old five skills on 1, 2, 3, Z and X, and uses the new ones.
test('a character saved before the new skills loads and uses them at its level', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{const o={...P,lvl:20};delete o.up;delete o.bar;const s=saves();s[slot]=o;localStorage['docta.v1']=JSON.stringify(s);mode='title'}`)
  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await expect(page.locator('#sk [data-s] kbd')).toHaveText(['1', '2', '3', 'Z', 'X'])
  await expect(page.locator('#sk [data-s].no')).toHaveCount(0)
  await run(page, arena)
  await until(page, `!me.safe`)
  await run(page, `{const m=mkMob('urbano',20,spot.x+2.5,spot.z,1);Object.assign(m,{x:spot.x+2.5,z:spot.z,stun:999});mobs.push(m);window.theFoe=m;me.tgt=m}`)
  for (const [key, i] of [['z', 3], ['x', 4]] as const) {
    await run(page, `{P.mp=D.mmp;window.hp0=theFoe.hp}`)
    await page.keyboard.press(key)
    await until(page, `me.cds[${i}]>0&&theFoe.hp<hp0`)
  }
  expect(await run(page, `[P.up,P.bar]`)).toEqual([{}, [0, 1, 2, 3, 4]])
})

// The cap went from 40 to 60 on the same curve: the experience from 1 to 40 is the one it always was, and a character
// saved at 40 under the old cap loads, goes on to 60 and stops there.
test('level cap: the curve to 40 is unchanged, a save at 40 reaches 60 and never 61', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  expect(await run(page, `(()=>{let t=0;for(let l=1;l<40;l++)t+=need(l);return[t,need(40),MAXLV]})()`)).toEqual([6380527, 535099, 60])
  await run(page, `{const o={...P,lvl:40,xp:500000,pts:0};const s=saves();s[slot]=o;localStorage['docta.v1']=JSON.stringify(s);mode='title'}`)
  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await until(page, `mode=='play'&&P.lvl==40`)
  await run(page, `gainXp(35099)`)
  expect(await run(page, `[P.lvl,P.xp,P.pts]`)).toEqual([41, 0, 5])
  await expect(page.locator('#lv')).toHaveText('41')
  await run(page, `{let t=0;for(let l=41;l<60;l++)t+=need(l);gainXp(t)}`)
  expect(await run(page, `[P.lvl,P.xp,P.pts]`)).toEqual([60, 0, 100])
  await run(page, `gainXp(1e9)`)
  expect(await run(page, `[P.lvl,P.xp,raidLv()]`)).toEqual([60, 0, 60])
  await expect(page.locator('#lv')).toHaveText('60')
})

test('a player switches the quality in game: Baja draws as before, Alta adds shadows, glow and depth, and it is saved', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  // A rainy night, whatever the date says.
  await run(page, `FX.wet=true`)
  await page.getByRole('button', { name: 'Opc.' }).click()
  await page.getByRole('button', { name: 'Baja', exact: true }).click()
  await until(page, `FX.q==0`)
  expect(await run(page, `[R.shadowMap.enabled,FX.rain.visible,FX.puddles.visible]`)).toEqual([false, false, false])
  await page.getByRole('button', { name: 'Media', exact: true }).click()
  await until(page, `FX.q==1`)
  expect(await run(page, `[R.shadowMap.enabled,moon.shadow.mapSize.x,FX.rain.visible,FX.comp.uniforms.uAO.value]`)).toEqual([true, 1024, true, 0])
  await page.getByRole('button', { name: 'Alta', exact: true }).click()
  await until(page, `FX.q==2`)
  expect(await run(page, `[R.shadowMap.enabled,moon.shadow.mapSize.x,FX.rain.visible,FX.comp.uniforms.uAO.value]`)).toEqual([true, 2048, true, 1])
  await page.getByRole('button', { name: 'Baja', exact: true }).click()
  await page.reload()
  await until(page, `!document.querySelector('#load')&&document.querySelector('#menu button')`, 60_000)
  expect(await run(page, `OPT.q`)).toBe(0)
})

// How far the camera is from what it looks at, and how high, once it has caught up with the player.
const camera = `(()=>({d:cam.position.distanceTo(new THREE.Vector3(me.x,1,me.z)),h:cam.position.y}))()`
// Clicking the ground a few steps away walks there: the click lands where it was aimed, whatever the camera.
async function clickLands(page: Page) {
  await run(page, `window.aim=free(me.x-3,me.z+4)`)
  await clickGround(page, `aim`)
  expect(await run<number>(page, `Math.hypot(me.click.x-aim.x,me.click.z-aim.z)`)).toBeLessThan(0.3)
}
// Where El Fisura Mayor's top and feet land on the screen.
const fisuraOn = `(()=>{const b=${boss},y=new THREE.Box3().setFromObject(b.a.body).max.y;return[proj(b.x,y,b.z).on,proj(b.x,0,b.z).on]})()`

test('the camera is closer and lower by default, the old one is an option in Opc., and the choice is saved', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await page.waitForTimeout(500)
  const near = await run<{ d: number; h: number }>(page, camera)
  await clickLands(page)
  await page.getByRole('button', { name: 'Opc.' }).click()
  await page.getByRole('button', { name: 'Cámara de antes, lejos y alta' }).click()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(500)
  const far = await run<{ d: number; h: number }>(page, camera)
  // About 15 % closer, and seen from 40° above the ground instead of 49°.
  expect(near.d / far.d).toBeGreaterThan(0.8)
  expect(near.d / far.d).toBeLessThan(0.9)
  expect(Math.asin(near.h / near.d) * 57.3).toBeLessThan(43)
  expect(Math.asin(far.h / far.d) * 57.3).toBeGreaterThan(47)
  await clickLands(page)
  // The choice survives a reload.
  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await expect(page.locator('#nm')).toHaveText('Ana')
  await page.waitForTimeout(500)
  expect((await run<{ d: number }>(page, camera)).d).toBeCloseTo(far.d, 0)
  // El Fisura Mayor, who pulls the camera back, stays in frame with both cameras, on a computer and on a phone:
  // whole when he stands between the camera and the player, and his feet when he is behind the player.
  await run(page, fisuraMayor('solo'))
  await bossOut(page)
  for (const size of [{ width: 1280, height: 720 }, { width: 390, height: 844 }])
    for (const old of [1, 0]) {
      await page.setViewportSize(size)
      for (const [dx, dz] of [[-6, -6], [6, 6]]) {
        await run(page, `{OPT.far=${old};me.inv=99;const b=${boss};me.x=b.x+${dx};me.z=b.z+${dz}}`)
        await page.waitForTimeout(400)
        const [top, feet] = await run<boolean[]>(page, fisuraOn)
        const where = `${size.width}x${size.height}, old camera ${old}, from ${dx},${dz}`
        expect(feet, where).toBe(true)
        if (dx < 0 && dz < 0) expect(top, where).toBe(true)
      }
    }
})

// Whether the camera is inside a wall, a roof or under the floor: the same test the camera makes, with each solid's height.
const camInside = `(()=>{const p=cam.position,L=W.hash.get(Math.floor(p.x/8)*1000+Math.floor(p.z/8));return p.y<.2||!!L?.some(o=>!o.off&&!o.low&&p.y<(o.h||16)&&p.x>o.x0&&p.x<o.x1&&p.z>o.z0&&p.z<o.z1)})()`

test('the right button turns the camera all the way round, the wheel brings it to the face, and the keys follow the view', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await page.waitForTimeout(500)
  const { width, height } = page.viewportSize()!
  const [mx, my] = [width / 2, height / 2]
  const drag = async (dx: number, dy: number) => {
    await page.mouse.move(mx, my)
    await page.mouse.down({ button: 'right' })
    await page.mouse.move(mx + dx, my + dy, { steps: 8 })
    await page.mouse.up({ button: 'right' })
  }
  const view = () => run<{ yaw: number; tilt?: number }>(page, `({yaw:OPT.yaw,tilt:OPT.tilt})`)
  // The browser's menu never opens over the game.
  expect(await run<boolean>(page, `(()=>{const e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});GL.dispatchEvent(e);return e.defaultPrevented})()`)).toBe(true)
  // Dragging with the right button turns the camera round the player and tilts it, between 12° and 60°.
  await drag(200, 60)
  expect(await view()).toEqual({ yaw: expect.closeTo(0.785 - 1.6, 2), tilt: expect.closeTo(55, 1) })
  await page.waitForTimeout(400)
  expect(await run<number>(page, `Math.abs(wrap(Math.atan2(cam.position.x-me.x,cam.position.z-me.z)-OPT.yaw))`)).toBeLessThan(0.1)
  await drag(0, 300)
  expect((await view()).tilt).toBe(60)
  await drag(0, -400)
  expect((await view()).tilt).toBe(12)
  // A double right click, or the Home key, puts it back where it starts. The angle is saved with the options.
  expect(JSON.parse(await run<string>(page, `localStorage['docta.opt']`)).tilt).toBe(12)
  await page.mouse.click(mx, my, { button: 'right', clickCount: 2 })
  expect(await view()).toEqual({ yaw: 0.785 })
  await drag(-150, 0)
  await page.keyboard.press('Home')
  expect(await view()).toEqual({ yaw: 0.785 })
  // The wheel brings it close enough to read a face, looking at the chest and head, and back out to the old far limit.
  for (let i = 0; i < 20; i++) await page.mouse.wheel(0, -120)
  await page.waitForTimeout(900)
  const close = await run<{ d: number; y: number }>(page, `(()=>{const d=cam.getWorldDirection(new THREE.Vector3()),p=cam.position,t=((me.x-p.x)*d.x+(me.z-p.z)*d.z)/(d.x*d.x+d.z*d.z);return{d:p.distanceTo(new THREE.Vector3(me.x,1.5,me.z)),y:p.y+d.y*t}})()`)
  expect(close.d).toBeLessThan(4)
  expect(close.y).toBeGreaterThan(1.5)
  for (let i = 0; i < 30; i++) await page.mouse.wheel(0, 120)
  expect(await run<number>(page, `OPT.zoom`)).toBe(44)
  // W walks away from the camera and S towards it, whatever the angle.
  for (const yaw of [2.4, -1.2]) {
    await run(page, `OPT.yaw=${yaw}`)
    for (const [key, sign] of [['w', -1], ['s', 1]] as const) {
      const from = await run<{ x: number; z: number }>(page, `({x:me.x,z:me.z})`)
      await page.keyboard.down(key)
      await page.waitForTimeout(350)
      await page.keyboard.up(key)
      const to = await run<{ x: number; z: number }>(page, `({x:me.x,z:me.z})`)
      const [dx, dz] = [to.x - from.x, to.z - from.z], l = Math.hypot(dx, dz)
      expect(l).toBeGreaterThan(0.5)
      expect((sign * (dx * Math.sin(yaw) + dz * Math.cos(yaw))) / l).toBeGreaterThan(0.9)
    }
  }
  // Next to a building, from every side and from low and high, it never ends up inside a wall or under the floor.
  await placeAt(page, `(o=>free(o.x1+1.2,(o.z0+o.z1)/2))(W.solids.find(o=>!o.off&&!o.low&&o.x1-o.x0>8&&o.z1-o.z0>8))`)
  for (const tilt of [12, 60])
    for (let i = 0; i < 8; i++) {
      await run(page, `OPT.yaw=${(i * Math.PI) / 4};OPT.tilt=${tilt}`)
      await page.waitForTimeout(150)
      expect(await run<boolean>(page, camInside)).toBe(false)
    }
})

// The sunglasses with every hat. The black outline is pushed out in the shader, so the rays meet a copy of each part pushed
// out the same way. From the front and from the side, across each lens and along its top under a visor or brim, the first
// thing they meet is the lens: not a visor, a brim, their outline or the brows. Without a visor the brows go over the lens, as on
// every face, so only its middle counts; the nose may touch a low lens's inner corner; the helmet's shield covers the whole face.
test('the sunglasses show whole under every hat, from the front and from the side', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  const hidden = await run<string[]>(page, `(async()=>{const frames=n=>new Promise(r=>{const f=()=>--n?requestAnimationFrame(f):r();requestAnimationFrame(f)}),bad=[],rc=new THREE.Raycaster(),k=new THREE.Color('#0e0b12'),
      lens=(g,i)=>{const c=g.attributes.color;return !!c&&Math.abs(c.getX(i)-k.r)+Math.abs(c.getY(i)-k.g)+Math.abs(c.getZ(i)-k.b)<.01},
      out=m=>{const g=m.geometry.clone(),p=g.attributes.position,n=g.attributes.normal,t=g.attributes.thin,v=new THREE.Vector3(),w=new THREE.Vector3();
        for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);w.fromBufferAttribute(n,i).normalize();const d=(1-(t?t.getX(i):0))*(.07+.026*Math.sin(v.x*23+v.y*17+v.z*29)+.014*Math.sin(-v.x*61+v.y*43+v.z*7));p.setXYZ(i,v.x+w.x*d,v.y+w.y*d,v.z+w.z*d)}
        const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.BackSide}));o.matrixAutoUpdate=false;o.matrixWorld.copy(m.matrixWorld);return o};
    for(const hat of['flat','back','side','beanie','bucket','none','peak','army','top']){Object.assign(P.look,{hat,hair:'short',shades:1,mask:0});rebuild();me.a.hand.visible=false;await frames(3);me.a.root.updateMatrixWorld(true);
      const all=[];me.a.root.traverse(o=>{if(o.isMesh&&o.visible)all.push(o)});me.a.hand.traverse(o=>all.includes(o)&&all.splice(all.indexOf(o),1));const meshes=all.map(o=>o.material===inkMat?out(o):o),glass=all.find(o=>o.material!==inkMat&&[...Array(o.geometry.attributes.position.count).keys()].some(i=>lens(o.geometry,i)));
      if(!glass){bad.push(hat+' has no lenses');continue}const g=glass.geometry,p=g.attributes.position;
      for(const s of[-1,1]){const v=[];for(let i=0;i<p.count;i++)if(Math.sign(p.getX(i))==s&&lens(g,i))v.push(new THREE.Vector3().fromBufferAttribute(p,i));
        const c=v.reduce((a,q)=>a.add(q),new THREE.Vector3()).divideScalar(v.length),top=Math.max(...v.map(q=>q.y))-.025,cap=['flat','side','peak','bucket','army'].includes(hat),ys=cap?[c.y,top]:[c.y];
        for(const[side,e]of[['front',[0,.15,3]],['side',[s*3,.15,1.2]]])for(const y of ys)for(const dx of y==top?[-.07,0,.07]:[0]){const to=glass.localToWorld(new THREE.Vector3(c.x+dx,y,c.z)),from=glass.localToWorld(new THREE.Vector3(c.x+dx+e[0],y+e[1],c.z+e[2]));
          rc.set(from,to.clone().sub(from).normalize());const h=rc.intersectObjects(meshes,false)[0];if(!(h&&h.object===glass&&lens(g,h.face.a)))bad.push(hat+' '+side+' '+s+' '+dx+(y==c.y?'':' top'))}}}
    me.a.hand.visible=true;
    return bad})()`)
  expect(hidden).toEqual([])
})

test('the rain stays outside: it stops inside a house and comes back on the street', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `FX.wet=true;OPT.q=1`)
  await until(page, `FX.rain.visible`)
  await expect(page.locator('#ll')).toContainText('Está garuando finito')
  await run(page, `window.theDoor=W.doors.find(d=>d.r.k=='casa'&&!d.lock&&!d.open);0`)
  const out = `(()=>{const r=theDoor.r,o=1.1;return theDoor.hz?{x:theDoor.x,z:theDoor.z<(r.z0+r.z1)/2?r.z0-o:r.z1+o}:{x:theDoor.x<(r.x0+r.x1)/2?r.x0-o:r.x1+o,z:theDoor.z}})()`
  await placeAt(page, out)
  await page.keyboard.press('e')
  await until(page, `theDoor.open`)
  await clickGround(page, `({x:(theDoor.r.x0+theDoor.r.x1)/2,z:(theDoor.r.z0+theDoor.r.z1)/2})`)
  await until(page, `me.room==theDoor.r`, 15_000)
  await until(page, `!FX.rain.visible&&!FX.puddles.visible`)
  await clickGround(page, out)
  await until(page, `!me.room&&FX.rain.visible`, 15_000)
})

// What the player's body draws: how many points each part has, and a sum of its colors, so a new shape or a new color both show.
const looks = (actor: string) => `(()=>{let n=0,c=0;${actor}.root.traverse(o=>{if(!o.isMesh||!o.visible)return;const a=o.geometry.attributes;n+=a.position.count;if(a.color)for(let i=0;i<a.color.array.length;i+=5)c+=a.color.array[i]});return n+':'+c.toFixed(2)})()`

test('a character has fingers, round joints and cloth folds at Media and Alta, the simple shapes at Baja, and changes its face', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  const parts = `[me.a.g.armL,me.a.g.legL,me.a.g.torso].map(g=>g.attributes.position.count)`
  const counts: number[][] = []
  for (const q of [0, 1, 2]) {
    await run(page, `{OPT.q=${q};resize()}`)
    await until(page, `me.a.dq==${q}`)
    counts.push(await run<number[]>(page, parts))
    // The character on screen draws the geometry of this quality.
    expect(await run(page, `[me.a.armR,me.a.legL,me.a.torso].every((p,i)=>p.children[0].geometry===[me.a.g.armR,me.a.g.legL,me.a.g.torso][i])`)).toBe(true)
  }
  for (let i = 0; i < 3; i++) {
    expect(counts[1][i]).toBeGreaterThan(counts[0][i])
    expect(counts[2][i]).toBeGreaterThan(counts[1][i])
  }
  // Calm standing, angry hitting, in pain when hit, laughing on the emote.
  await run(page, arena)
  await until(page, `!me.safe&&me.a.ex=='calma'`)
  await run(page, `{window.faces=new Set();const f=me.a.anim.bind(me.a);me.a.anim=(dt,mv)=>{f(dt,mv);faces.add(me.a.fm.geometry)};const m=mkMob('urbano',1,spot.x+2,spot.z,1);Object.assign(m,{x:spot.x+2,z:spot.z,stun:999});mobs.push(m);window.theFoe=m;me.tgt=m}`)
  await page.keyboard.press('Space')
  await until(page, `me.a.ex=='bronca'`)
  await until(page, `theFoe.a?.ex=='dolor'`)
  await run(page, `{mobs.length=0;theFoe.a.dispose();me.tgt=null}`)
  await until(page, `me.a.ex=='calma'`)
  await run(page, `{me.inv=0;hurtMe(3,null)}`)
  await until(page, `me.a.ex=='dolor'`)
  await run(page, `emote('laugh')`)
  await until(page, `me.a.ex=='risa'`)
  expect(await run(page, `faces.size`)).toBe(4)
})

// The gold grills read from the creator's distance: big gold teeth in the calm face, an open grin when laughing or talking,
// a glint at Media and Alta. Without grills the grin shows white teeth. Screenshots of both, on desktop and phone, are attached.
test('a face with gold grills shows big gold teeth and a glint in the creator and in game, and one without shows white teeth', async ({ page, service, problems }) => {
  const teeth = (who: string, color: string) => `(a=>{const c=a.fm.geometry.attributes.color,k=new THREE.Color('${color}');let n=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-k.r)+Math.abs(c.getY(i)-k.g)+Math.abs(c.getZ(i)-k.b)<.01)n++;return n/36})(${who})`
  const gold = (who: string) => run<number>(page, teeth(who, '#ffc93c'))
  const white = (who: string) => run<number>(page, teeth(who, '#f4efe4'))
  const shot = async (name: string) => test.info().attach(name, { body: await page.screenshot(), contentType: 'image/png' })
  await open(page, service, problems)
  await run(page, `{OPT.q=1;resize()}`)
  await page.getByRole('button', { name: 'Jugar' }).click()
  await page.getByLabel('Apodo').fill('Ana')
  await run(page, `{Object.assign(ui.nw.look,{grill:0,mask:0});title.set(ui.nw.look,'bate')}`)
  // In the creator the character stands calm: without grills, a closed mouth and no glint.
  await until(page, `title.a.ex=='calma'&&title.a.dq==1`)
  expect([await gold('title.a'), await run(page, `!!title.a.gs`)]).toEqual([0, false])
  await shot('creator, no grills')
  await page.getByRole('button', { name: 'Grills de oro' }).click()
  await until(page, `title.a.look.grill=='#ffc93c'&&title.a.dq==1`)
  expect(await gold('title.a')).toBe(5)
  await until(page, `title.a.gs.visible`)
  await shot('creator, grills')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(400)
  await shot('creator, grills, phone')
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.getByRole('button', { name: 'Salir a la calle' }).click()
  await expect(page.locator('#nm')).toHaveText('Ana')
  // At every quality the gold teeth are there; the glint shows at Media and Alta, not at Baja.
  for (const q of [0, 1, 2]) {
    await run(page, `{OPT.q=${q};resize()}`)
    await until(page, `me.a.dq==${q}&&me.a.ex=='calma'`)
    expect(await gold('me.a'), `quality ${q}`).toBe(5)
    const glint = await run<number>(page, `new Promise(r=>{let s=0;const i=setInterval(()=>s|=me.a.gs.visible,40);setTimeout(()=>{clearInterval(i);r(s)},2600)})`)
    expect(glint, `quality ${q}`).toBe(q ? 1 : 0)
  }
  // Laughing, an open grin with two rows of six gold teeth; talking opens it too.
  await run(page, `emote('laugh')`)
  await until(page, `me.a.ex=='risa'`)
  expect([await gold('me.a'), await white('me.a')]).toEqual([12, 0])
  await shot('laughing, grills')
  await run(page, `me.a.pose='idle'`)
  await until(page, `me.a.ex=='calma'`)
  await run(page, `say(me,'¿Qué onda?')`)
  await until(page, `me.a.ex=='risa'`)
  // Without grills: the same grin with white teeth and no gold.
  await run(page, `{P.look.grill=0;rebuild();emote('laugh')}`)
  await until(page, `me.a.ex=='risa'`)
  expect([await gold('me.a'), await white('me.a'), await run(page, `!!me.a.gs`)]).toEqual([0, 6, false])
  await shot('laughing, no grills')
})

// The level-up close-up fits the whole head, from the top of any hat or hair to the grills, between the black bars,
// for every hat, hair, beard and glasses in the creator, on desktop and phone. Seen again from the Personaje window
// it gives nothing and changes nothing in the save.
test('the level-up close-up frames any hat, hair, beard and glasses, and seeing it again changes nothing', async ({ page, service, problems }) => {
  test.setTimeout(240_000)
  await open(page, service, problems)
  await create(page, 'Ana')
  // Where the top of the head and the grills fall on screen, as a fraction of its height and width.
  const framed = `(()=>{const b=new THREE.Box3().setFromObject(me.a.torso.children[0]),c=b.getCenter(new THREE.Vector3()),f=v=>{v.project(cam);return[(1+v.x)/2,(1-v.y)/2]};return{top:f(new THREE.Vector3(c.x,b.max.y,c.z)),mouth:f(me.a.fm.localToWorld(new THREE.Vector3(...hp(.02,1.07,.36))))}})()`
  const inside = ({ top, mouth }: { top: number[]; mouth: number[] }) => top[1] > 0.11 && mouth[1] < 0.89 && [top[0], mouth[0]].every((x) => x > 0.05 && x < 0.95)
  // Every option of the creator. The close-up starts as in the game and jumps to 1.85 s, when the camera has moved in.
  const hats = ['flat', 'back', 'side', 'beanie', 'bucket', 'none']
  const hairs = ['short', 'long', 'rasta', 'afro', 'bun', 'mohawk', 'bald']
  const looks = hats.flatMap((hat) => hairs.flatMap((hair) => [0, 1].flatMap((beard) => [0, 1].map((shades) => ({ hat, hair, beard, shades })))))
  // What a level-up would give, in the game and in the save (which also saves itself every 5 s with the time and the place).
  const kept = `JSON.stringify([P,saves()[slot]].map(p=>[p.lvl,p.xp,p.pts,p.$,p.it,p.inv,p.eq,p.look]))`
  for (const [width, height] of [[1280, 720], [390, 844]]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(300)
    const outside = await run<string[]>(page, `(async()=>{const frames=n=>new Promise(r=>{const f=()=>--n?requestAnimationFrame(f):r();requestAnimationFrame(f)}),bad=[];
      for(const l of ${JSON.stringify(looks)}){Object.assign(P.look,l,{grill:'#ffc93c',mask:0});rebuild();me.cq=P.lvl;me.cr=1;await frames(2);me.cine.t=1.85;await frames(3);
        const f=${framed};if(!(${inside.toString()})(f))bad.push(JSON.stringify(l)+' '+JSON.stringify(f));cineEnd()}return bad})()`)
    expect(outside, `${width}x${height}`).toEqual([])
    // From the Personaje window, with grills and with white teeth: it plays and nothing in the save changes.
    for (const grill of ['#ffc93c', 0]) {
      await run(page, `{Object.assign(P.look,{hat:'bucket',hair:'afro',beard:1,shades:1,grill:${JSON.stringify(grill)},mask:0});rebuild();save()}`)
      const before = await run<string>(page, kept)
      const safe = await run<number>(page, `me.inv`)
      await page.keyboard.press('c')
      await page.getByRole('button', { name: 'Ver mi guiño' }).click()
      await until(page, `me.cine?.t>1.9`)
      const what = `grill ${grill} at ${width}x${height}`
      expect(inside(await run(page, framed)), what).toBe(true)
      expect(await run(page, `me.a.sm.every(m=>m.visible)&&me.a.sm.length`), what).toBe(13)
      expect(await run(page, `me.a.sm.slice(1).every(m=>m.material.color.getHexString()==${JSON.stringify(grill ? 'ffc93c' : 'f4efe4')})`), what).toBe(true)
      await until(page, `!me.cine`, 5_000)
      expect(await run<string>(page, kept), what).toBe(before)
      // No extra invulnerability either; time stands still while the window is open and during the close-up.
      expect(await run<number>(page, `me.inv`), what).toBeLessThanOrEqual(safe)
    }
  }
})

// Levels 5, 10 and 20 get the close-up; the ones in between a short fist up with a grin and gold sparks. With shake
// off neither moves the camera on its own, and a key skips the close-up.
test('the close-up plays at levels 5, 10 and 20 and a smaller effect at the levels in between', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  const levelUp = (lvl: number) => run(page, `{P.lvl=${lvl - 1};P.xp=0;gainXp(need(P.lvl)/(1+bsum('xp'))+1)}`)
  for (const lvl of [5, 10, 20]) {
    await levelUp(lvl)
    await until(page, `me.cine?.l==${lvl}`)
    await expect(page.locator('#cn b')).toHaveText(`Nivel ${lvl}`)
    await until(page, `!me.cine`, 5_000)
  }
  for (const lvl of [6, 11, 21]) {
    await levelUp(lvl)
    expect(await run(page, `[P.lvl,me.cq,!!me.cine,me.a.cheer>1]`)).toEqual([lvl, 0, false, true])
    await until(page, `me.a.ex=='risa'&&me.a.armR.rotation.x<-2.5`)
    await until(page, `!me.a.cheer`)
  }
  // Shake off: the in-between level does not shake, and the close-up neither punches in nor sways.
  await run(page, `OPT.shake=0`)
  const still = await run<number>(page, `me.shake`)
  await levelUp(7)
  expect(await run<number>(page, `me.shake`)).toBeLessThanOrEqual(still)
  await run(page, `{me.cq=P.lvl;me.cr=1}`)
  await until(page, `me.cine?.t>.75`)
  const angles = await run<number[]>(page, `new Promise(r=>{const a=[],i=setInterval(()=>{a.push(Math.atan2(cam.position.x-me.x,cam.position.z-me.z))},100);setTimeout(()=>{clearInterval(i);r(a)},1500)})`)
  expect(Math.max(...angles) - Math.min(...angles)).toBeLessThan(0.001)
  // Any key skips it.
  await page.keyboard.press('Escape')
  await until(page, `!me.cine`, 1_000)
})

// Every slot shows on the body, for the player and for another player online who sees the same character.
test('equipping an item in each slot changes how the character looks, and another player sees it', async ({ page, browser, service, problems }) => {
  const other = await browser.newPage()
  for (const each of [page, other]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(other, 'Beto')
  await run(page, `{OPT.q=1;resize()}`)
  for (const [slot, base] of [['arma', 'Llave cruz'], ['gorra', 'Piluso'], ['buzo', 'Campera inflada'], ['pant', 'Bermuda cargo'], ['zapas', 'Botas de obra'], ['cadena', 'Medallón']]) {
    const before = await run<string>(page, looks('me.a'))
    const name = await run<string>(page, `{const g=mkGear(3,2);Object.assign(g,{slot:'${slot}',b:'${base}',n:'${base}'});P.inv=[g];ui.sel=null;ui.open('inv');gearName(g)}`)
    await page.getByRole('button', { name, exact: true }).first().click()
    await page.getByRole('button', { name: 'Ponerse' }).click()
    await until(page, `P.eq['${slot}']?.b=='${base}'`)
    expect(await run<string>(page, looks('me.a')), slot).not.toBe(before)
  }
  const before = await run<string>(page, looks('me.a'))
  await run(page, `{ui.close();P.wing=Object.keys(WINGS)[0];rebuild()}`)
  expect(await run<string>(page, looks('me.a')), 'alas').not.toBe(before)
  expect(await run(page, `[me.a.look.top,me.a.look.legs,me.a.look.feet,me.a.look.pend,me.a.look.hat]`)).toEqual(['campera', 'cargo', 'botas', 'medallon', 'bucket'])
  // Beto draws Ana with the same body, at the same quality.
  await run(other, `{OPT.q=1;resize()}`)
  await until(other, `(a=>a?.a&&a.a.look.pend=='medallon'&&a.a.wings&&a.a.dq==1)(Net.list().find(a=>a.s.n=='Ana'))`)
  expect(await run(other, `(a=>[a.a.look.top,a.a.look.legs,a.a.look.feet,a.a.look.hat,a.a.look.w,a.a.g.torso.attributes.position.count,a.a.g.legL.attributes.position.count,!!a.a.fm])(Net.list().find(a=>a.s.n=='Ana'))`))
    .toEqual(['campera', 'cargo', 'botas', 'bucket', 'llave', ...await run<number[]>(page, `[me.a.g.torso.attributes.position.count,me.a.g.legL.attributes.position.count]`), true])
  await other.close()
})

// Enemies are built the same way: at Media they get the detailed body, and a face that changes.
test('enemies use the same detailed body and faces', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{OPT.q=0;resize()}`)
  await until(page, `mobs.some(m=>m.a?.fm&&m.a.dq==0)`)
  await run(page, `window.foe=mobs.find(m=>m.a?.fm);window.low=foe.a.g.armL.attributes.position.count`)
  await run(page, `{OPT.q=1;resize()}`)
  await until(page, `foe.a.dq==1&&foe.a.g.armL.attributes.position.count>low&&foe.a.armR.children[0].geometry===foe.a.g.armR`)
  expect(await run(page, `foe.a.ex`)).toMatch(/calma|bronca|dolor|risa/)
})

// Cocky, not worried: the brows' inner ends go down in the calm face (for the player and enemies), never up when laughing or
// winking, and only up in pain. In the level-up close-up the brows show in front of every hat. Brows are the only part of
// the face in the hair colour, so their tilt is the slope of those points: positive when the inner ends are lower.
test('the calm face looks cocky, only pain raises the inner ends of the brows, and they show in front of every hat', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  const tilt = (geo: string) => `(g=>{const p=g.attributes.position,c=g.attributes.color,k=new THREE.Color('#7a2fd0');let n=0,sx=0,sy=0,sxy=0,sxx=0;
    for(const s of[-1,1]){const v=[];for(let i=0;i<p.count;i++)if(Math.sign(p.getX(i))==s&&Math.abs(c.getX(i)-k.r)+Math.abs(c.getY(i)-k.g)+Math.abs(c.getZ(i)-k.b)<.01)v.push([Math.abs(p.getX(i)),p.getY(i)]);
      const mx=v.reduce((a,q)=>a+q[0],0)/v.length,my=v.reduce((a,q)=>a+q[1],0)/v.length;sxy+=v.reduce((a,q)=>a+(q[0]-mx)*(q[1]-my),0);sxx+=v.reduce((a,q)=>a+(q[0]-mx)**2,0)}return sxy/sxx})(${geo})`
  const slopes = await run<Record<string, number>>(page, `Object.fromEntries(['calma','guiño','risa','dolor','bronca'].map(e=>[e,${tilt(`faceGeo({...P.look,hairc:'#7a2fd0',hat:'beanie',shades:0},e,1)`)}]))`)
  expect(slopes.calma).toBeGreaterThan(0.1)
  expect(slopes['guiño']).toBeGreaterThanOrEqual(0)
  expect(slopes.risa).toBeGreaterThanOrEqual(0)
  expect(slopes.bronca).toBeGreaterThan(0)
  expect(slopes.dolor).toBeLessThan(0)
  // Calm also has eyelids and a half smile, with and without grills, and enemies draw the same calm face.
  const lids = (grill: string) => `(g=>{const c=g.attributes.color,k=new THREE.Color(dark(P.look.skin,.93));let n=0;for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i)-k.r)+Math.abs(c.getY(i)-k.g)+Math.abs(c.getZ(i)-k.b)<.01)n++;return n})(faceGeo({...P.look,shades:0,grill:${grill}},'calma',1))`
  expect(await run<number>(page, lids("'#ffc93c'"))).toBeGreaterThan(0)
  expect(await run<number>(page, lids('0'))).toBeGreaterThan(0)
  await until(page, `mobs.some(m=>m.a?.fm)`)
  expect(await run<number>(page, `(a=>{a.setFace('calma');return ${tilt(`faceGeo({...a.look,hairc:'#7a2fd0'},'calma',a.dq)`)}})(mobs.find(m=>m.a?.fm).a)`)).toBeGreaterThan(0.1)
  // From the close-up camera, the first thing of the character a ray to each brow meets is the face, for every hat, winking and calm.
  const hidden = await run<string[]>(page, `(async()=>{const frames=n=>new Promise(r=>{const f=()=>--n?requestAnimationFrame(f):r();requestAnimationFrame(f)}),bad=[],rc=new THREE.Raycaster();
    for(const hat of['flat','back','side','beanie','bucket','none','peak','helmet','army','top']){Object.assign(P.look,{hat,hair:'short',shades:0,mask:0});rebuild();me.cq=P.lvl;me.cr=1;await frames(2);me.cine.t=1.85;await frames(3);
      for(const e of['guiño','calma']){me.a.setFace(e);me.a.root.updateMatrixWorld(true);cam.updateMatrixWorld();const g=me.a.fm.geometry,p=g.attributes.position,c=g.attributes.color,k=new THREE.Color(P.look.hairc||'#241a1c');
        for(const s of[-1,1]){const m=new THREE.Vector3();let n=0;for(let i=0;i<p.count;i++)if(Math.sign(p.getX(i))==s&&Math.abs(c.getX(i)-k.r)+Math.abs(c.getY(i)-k.g)+Math.abs(c.getZ(i)-k.b)<.01){m.add(new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i)));n++}
          const w=me.a.fm.localToWorld(m.divideScalar(n));rc.set(cam.position,w.clone().sub(cam.position).normalize());rc.camera=cam;
          const hit=rc.intersectObject(me.a.torso,true).find(h=>h.object===me.a.fm||h.object.geometry===me.a.g.torso);if(hit?.object!==me.a.fm)bad.push(hat+' '+e+' '+s)}}
      cineEnd()}return bad})()`)
  expect(hidden).toEqual([])
})

// The pose of an actor at one moment of its animation, standing (0) or walking (1), with no hit reaction going on.
const pose = (actor: string, mv: number) => `(A=>{A.ouch=0;A.pose='idle';A.t=1.3;A.anim(0,${mv});return[A.torso.rotation.x,A.torso.rotation.y,A.torso.rotation.z,A.torso.position.y,A.armL.rotation.x,A.armL.rotation.z,
  A.armR.rotation.x,A.armR.rotation.z,A.legL.rotation.x,A.legL.rotation.z,A.legR.rotation.z,A.body.rotation.z,A.body.position.z].map(v=>v.toFixed(2)).join()})(${actor})`

// Each class walks with its own swagger and stands its own way, and a hit makes the body flinch, stagger or lash back
// by how hard it was. Beto sees Ana do the same. It is only the drawing: combat keeps its own hits and timings.
test('each class has its own swagger and idle, a hit gets a reaction by its weight, and another player sees them', async ({ page, browser, service, problems }) => {
  const other = await browser.newPage()
  for (const each of [page, other]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(other, 'Beto')
  await until(other, `Net.list().some(a=>a.s?.n=='Ana'&&a.a)`)
  await run(other, `window.ana=Net.list().find(a=>a.s.n=='Ana');0`)
  const idle = new Set<string>(), walk = new Set<string>()
  for (const kind of ['pesado', 'grafitero', 'mc', 'skater']) {
    await run(page, `{P.cls='${kind}';rebuild()}`)
    const [still, moving] = [await run<string>(page, pose('me.a', 0)), await run<string>(page, pose('me.a', 1))]
    expect(still, kind).not.toBe(moving)
    idle.add(still)
    walk.add(moving)
    // Beto draws Ana with her class, standing and walking the same way.
    await until(other, `ana.a?.look.cls=='${kind}'&&!ana.a.atk`)
    expect([await run(other, pose('ana.a', 0)), await run(other, pose('ana.a', 1))], kind).toEqual([still, moving])
  }
  expect([idle.size, walk.size]).toEqual([4, 4])
  // A hit sets a reaction by its weight, each with its own pose, and it wears off.
  const still = await run<string>(page, pose('me.a', 0))
  const reacted = new Set<string>()
  for (const [weight, reaction] of [['light', 'flinch'], ['heavy', 'stagger'], ['crit', 'lash']]) {
    const [react, hit] = await run<[string, string]>(page, `{const A=me.a;A.hit('${weight}');A.t=1.3;A.anim(.05,0);[A.react,[A.torso.rotation.x,A.torso.rotation.y,A.torso.rotation.z,A.torso.position.y,A.armL.rotation.x,A.armL.rotation.z,
      A.armR.rotation.x,A.armR.rotation.z,A.legL.rotation.x,A.legL.rotation.z,A.legR.rotation.z,A.body.rotation.z,A.body.position.z].map(v=>v.toFixed(2)).join()]}`)
    expect(react).toBe(reaction)
    expect(hit, weight).not.toBe(still)
    reacted.add(hit)
  }
  expect(reacted.size).toBe(3)
  await until(page, `me.a.ouch==0`)
  // In the street the game picks it: an enemy hit light, heavy or critical reacts by it, and a big blow to Ana throws her back.
  await run(page, arena)
  await run(page, foe('urbano', 3))
  await run(page, `theFoe.cd=99`)
  await until(page, `theFoe.a`)
  const enemy = (mult: number, crit: number) => run<string>(page, `{const m=theFoe;m.hp=m.mhp=1e9;const c=D.crit;D.crit=0;hitMob(m,${mult},{crit:${crit}});D.crit=c;m.a.react}`)
  expect([await enemy(1.12, 0), await enemy(2.8, 0), await enemy(1.12, 1)]).toEqual(['flinch', 'stagger', 'lash'])
  await run(other, `{window.got=[];const h=ana.a.hit.bind(ana.a);ana.a.hit=k=>{got.push(k);h(k)}}`)
  await run(page, `P.hp=D.mhp`)
  await until(other, `ana.hp==100`)
  expect(await run(page, `{me.inv=0;hurtMe(D.mhp*.5);me.a.react}`)).toBe('lash')
  // Beto sees Ana thrown back too.
  await until(other, `got.includes('crit')`)
  await other.close()
})

// A character saved with gear from before: the same item fields as always. It loads and wears it on the body.
test('a character saved before visible gear loads and wears its gear', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{const o={...P,eq:{buzo:{id:'a1',slot:'buzo',b:'Remera larga',n:'Remera larga',q:1,lv:2,up:0,c:'#2f6fc4'},pant:{id:'a2',slot:'pant',b:'Jogging caído',n:'Jogging caído',q:0,lv:2,up:0,c:'#3a3742'},gorra:{id:'a3',slot:'gorra',b:'Gorra plana',n:'Gorra plana',q:3,lv:2,up:2,c:'#e8b92f'}}};const s=saves();s[slot]=o;localStorage['docta.v1']=JSON.stringify(s);mode='title'}`)
  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await expect(page.locator('#nm')).toHaveText('Ana')
  expect(await run(page, `[me.a.look.top,me.a.look.hood,me.a.look.legs,me.a.look.hat,me.a.look.pend,me.a.look.feet]`)).toEqual(['remera', '#2f6fc4', 'jog', 'back', 'no', undefined])
})

// The four known places of the city are named: the Catedral and the Buen Pastor say so when you arrive, all four are
// pinned on the map, and the facade details (awnings, balconies, cables) only show from Media up.
test('the known places are named on arrival and on the map, and the facade details follow the quality', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  expect(await run(page, `LANDMARKS.map(l=>l.n)`)).toEqual(['Catedral', 'Paseo del Buen Pastor', 'La Cañada', 'Parque Sarmiento'])
  // A name sign on each of the four, drawn in the city.
  expect(await run(page, `{let n=0;scene.traverse(o=>{if(o.material===W.mats.name)n+=o.geometry.attributes.position.count});n}`)).toBeGreaterThanOrEqual(4 * 6)
  await run(page, `me.inv=99`)
  await placeAt(page, `free(-32,-5)`)
  await expect(page.locator('#bn')).toContainText('Catedral')
  await placeAt(page, `free(0,92)`)
  await expect(page.locator('#bn')).toContainText('Paseo del Buen Pastor')
  await until(page, `LIFE.jets.visible&&LIFE.jets.instanceMatrix.array.some(v=>v>1)`)
  await page.getByRole('button', { name: 'Opc.' }).click()
  await page.getByRole('button', { name: 'Baja', exact: true }).click()
  await until(page, `FX.q==0&&W.det.length>0&&W.det.every(m=>!m.visible)`)
  await page.getByRole('button', { name: 'Media', exact: true }).click()
  await until(page, `FX.q==1&&W.det.every(m=>m.visible)`)
})

// Traffic, people and stray dogs walk the blocks around the player: fewer at Baja, more at Alta. They never add
// anything solid, so the collision grid stays the same, a car waits for a player in front of it, and a player walks
// straight through a pedestrian.
test('street life moves, is lighter at Baja, never blocks a player and leaves collisions alone', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{me.inv=99;window.solids=W.solids.length;window.grid=W.city.grid.reduce((a,v)=>a+v,0)}`)
  await placeAt(page, `free(30,20)`)
  await run(page, `{OPT.q=0;resize()}`)
  await until(page, `LIFE.car.count==6&&LIFE.torso.count==10&&LIFE.dog.count==3`)
  await run(page, `{OPT.q=2;resize()}`)
  await until(page, `LIFE.car.count==20&&LIFE.torso.count==36&&LIFE.dog.count==10`)
  // They move.
  await until(page, `LIFE.A.car.some(a=>a.ring&&a.go)&&LIFE.A.ped.some(a=>a.ring&&a.go)`)
  await run(page, `window.was=LIFE.A.ped.map(a=>[a.x,a.z])`)
  await until(page, `LIFE.A.ped.filter((a,i)=>a.ring&&Math.hypot(a.x-was[i][0],a.z-was[i][1])>.5).length>5`)
  // A car stops for a player standing in front of it, and the player is not pushed.
  await run(page, `{const a=window.car=LIFE.A.car.find(a=>a.ring&&a.go&&!blocked(a.x+a.hx*3.5,a.z+a.hz*3.5));me.x=a.x+a.hx*3.5;me.z=a.z+a.hz*3.5;me.path=[];me.tgt=null;window.at=[me.x,me.z]}`)
  await page.waitForTimeout(400)
  await run(page, `window.ct=car.t`)
  await page.waitForTimeout(800)
  expect(await run(page, `[car.go,car.t==ct,Math.hypot(me.x-at[0],me.z-at[1])<.05]`)).toEqual([0, true, true])
  // Once the player steps aside, the car goes on.
  await placeAt(page, `free(car.x+car.hz*8,car.z-car.hx*8)`)
  await until(page, `car.go&&car.t!=ct`)
  // A player walks right through a pedestrian to the other side.
  await run(page, `{const a=window.ped=LIFE.A.ped.find(a=>a.ring&&!blocked(a.x+a.hx*3,a.z+a.hz*3)&&!blocked(a.x-a.hx*1.5,a.z-a.hz*1.5));window.to={x:a.x+a.hx*3,z:a.z+a.hz*3};me.x=a.x-a.hx*1.5;me.z=a.z-a.hz*1.5;me.path=[];me.tgt=null}`)
  await page.waitForTimeout(600)
  await clickGround(page, `to`)
  await until(page, `Math.hypot(me.x-to.x,me.z-to.z)<.8`)
  expect(await run(page, `[W.solids.length==solids,W.city.grid.reduce((a,v)=>a+v,0)==grid]`)).toEqual([true, true])
})

// La Cañada has a stone bridge at the middle of each block: a player crosses the stream on foot.
test('each neighbourhood has its own palette, and its street props and details are lighter at Baja than at Alta', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  // Seven neighbourhoods: no two share a sidewalk colour, and their sidewalks plus fronts are far apart in colour (0-255 per channel).
  const Z = `['centro','nueva','guemes','alberdi','alta','vicente','cerro']`
  expect(await run(page, `new Set(${Z}.map(z=>WALK[z])).size`)).toBe(7)
  const gap = await run<number>(page, `(()=>{const rgb=h=>[1,3,5].map(i=>parseInt(h.length==4?h[i/2+.5|0].repeat(2):h.slice(i,i+2),16)),avg=L=>[0,1,2].map(k=>L.reduce((a,h)=>a+rgb(h)[k],0)/L.length),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    let m=1e9;for(const a of ${Z})for(const b of ${Z})if(a<b)m=Math.min(m,d(rgb(WALK[a]),rgb(WALK[b]))+d(avg(TINT[a]),avg(TINT[b])));return m})()`)
  expect(gap).toBeGreaterThan(50)
  // Kiosks and stalls of five kinds along the streets, and the artisans' tables only in Güemes.
  expect(await run(page, `[W.stalls.length>=10,new Set(W.stalls.map(s=>s.t)).size,W.stalls.some(s=>s.t=='feria'),W.stalls.every(s=>s.t!='feria'||s.zone=='guemes')]`)).toEqual([true, 6, true, true])
  const drawn = `(()=>{let n=0;scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.visible)n+=o.geometry.attributes.position.count});return n})()`
  await run(page, `OPT.q=0`)
  await until(page, `FX.q==0&&W.det.every(m=>!m.visible)`)
  const baja = await run<number>(page, drawn)
  await run(page, `OPT.q=2`)
  await until(page, `FX.q==2&&W.det.every(m=>m.visible)`)
  const alta = await run<number>(page, drawn)
  expect(baja).toBeLessThan(alta * 0.8)
})
test('kiosks and stalls never trap a player, house doors stay free and collisions do not change with the quality', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  // Each stall is away from doors, with the strip along the wall free behind it and a way round to the street in front.
  expect(await run(page, `W.stalls.filter(s=>{const a=(s.x0+s.x1)/2,y=s.z0-.5,to={x:a,z:s.z1+2.5},p=findPath({x:a,z:y},to);
    return W.doors.some(d=>Math.hypot(d.x-a,d.z-(s.z0+s.z1)/2)<3.5)||blocked(a,y)||!lineFree({x:s.x0-1.5,z:y},{x:s.x1+1.5,z:y})||!p.length||Math.hypot(p.at(-1).x-to.x,p.at(-1).z-to.z)>2}).length`)).toBe(0)
  // In front of every house door there is room to stand.
  expect(await run(page, `W.doors.filter(d=>d.r.k=='casa').filter(d=>{const r=d.r,o=1.1,q=d.hz?{x:d.x,z:d.z<(r.z0+r.z1)/2?r.z0-o:r.z1+o}:{x:d.x<(r.x0+r.x1)/2?r.x0-o:r.x1+o,z:d.z};return blocked(q.x,q.z)}).length`)).toBe(0)
  // The same solids and the same grid at Baja and at Alta.
  const grid = `[W.solids.length,W.city.grid.reduce((a,v)=>a+v,0)]`
  await run(page, `OPT.q=0`)
  await until(page, `FX.q==0`)
  const baja = await run(page, grid)
  await run(page, `OPT.q=2`)
  await until(page, `FX.q==2`)
  expect(await run(page, grid)).toEqual(baja)
  // A player walks behind a stall, between it and the wall, from one end to the other.
  await run(page, `{me.inv=99;const s=window.st=W.stalls[0];window.to={x:s.x1+1.5,z:s.z0-.5}}`)
  await placeAt(page, `({x:st.x0-1.5,z:st.z0-.5})`)
  await clickGround(page, `to`)
  await until(page, `Math.hypot(me.x-to.x,me.z-to.z)<.8`)
})
test('a player crosses La Cañada over its bridge', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `me.inv=99`)
  expect(await run(page, `[blocked(-96,0),blocked(-96,6)]`)).toEqual([0, 1])
  await placeAt(page, `free(-102,0)`)
  // In two legs, onto the bridge and then off it: the low camera does not show a point 12 steps away.
  await clickGround(page, `({x:-96,z:0})`)
  await until(page, `me.x>-97`)
  await clickGround(page, `({x:-90,z:0})`)
  await until(page, `me.x>-91`)
})

// Raid mechanics that need two: two switches at once, a garrafa carried between two, and lifting a fallen friend.
// Each one has a solo version. Los Túneles has the switches on Tramo 2 and the garrafa on Tramo 3; the host keeps their state.
const tunnels = (id: string, floor: number) => `{${strong};towerStart('${id}',5,0,${floor},0,'tuneles')}`
// The host knocks out every enemy until the floor is clean, as a quick fight would; the hold floor skips its wait.
const sweep = `window.sweep=setInterval(()=>{if(!T)return;if(RD.floors[T.fl].hold)T.st.t=999;for(const m of mobs)if(m.rd&&m.st!='dead'){m.hp=0;killMob(m)}},250)`
const spot = (x: number, z: number) => `free(RX+${x},${z})`
const garrafa = `({x:RX+T.st.mc[2]/10,z:T.st.mc[3]/10})`

// Two players in a band, both in Los Túneles on a floor; Ana is the host.
async function bandIn(page: Page, other: Page, service: StandIn, problems: string[], floor: number) {
  for (const each of [page, other]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(other, 'Beto')
  await until(page, `Net.list().some(a=>a.s?.n=='Beto')`)
  await page.keyboard.press('g')
  await page.getByRole('button', { name: 'A la banda' }).click()
  await page.keyboard.press('Escape')
  await other.locator('#ask [data-a=yes]').click()
  await until(page, `Net.mates().length==1`)
  await run(page, tunnels('banda', floor))
  await until(other, `Net.mates().some(a=>a.s.i)`)
  // Beto joins as "Entrar con la banda" does: the leader's raid, level, difficulty and floor.
  await run(other, `{${strong};const a=Net.mates().find(a=>a.s.i);towerStart(a.s.i[0],a.s.i[4],a.s.i[5],a.s.i[1],0,RK[a.s.i[6]])}`)
  await until(page, `mates().length==1`)
  expect(await run(other, `isHost()`)).toBe(false)
}

// Walks both players side by side to a spot, a short step at a time, as two people carrying something do.
async function carryTo(players: Page[], x: number, z: number) {
  for (let i = 0; i < 60; i++) {
    const at = await run<{ x: number; z: number }>(players[0], garrafa)
    const dx = RX(x) - at.x, dz = z - at.z, l = Math.hypot(dx, dz)
    if (l < 0.5 || (await run(players[0], `T.st.mc[4]`))) return
    const k = Math.min(1, 1 / l)
    await Promise.all(players.map((p, n) => run(p, `{me.x=${at.x + dx * k + (players.length > 1 ? (n ? 0.6 : -0.6) : 0)};me.z=${at.z + dz * k}}`)))
    await players[0].waitForTimeout(450)
  }
}
const RX = (x: number) => 1000 + x

test('two players press both switches together to open the lift, and carry the garrafa between them to the pump', async ({ page, browser, service, problems }) => {
  test.setTimeout(150_000)
  const context = await browser.newContext()
  const other = await context.newPage()
  await bandIn(page, other, service, problems, 1)
  for (const each of [page, other]) await run(each, `setInterval(()=>{if(T)me.inv=99},200)`)
  await run(page, sweep)

  // Clean, but the lift stays shut until both switches are down at the same time.
  await until(page, `T.st.txt=='Pisen los dos botones a la vez'`, 60_000)
  await until(other, `T.st.txt=='Pisen los dos botones a la vez'`)
  expect(await run(page, `T.st.done`)).toBe(0)
  await placeAt(page, `free(RX,1.5-RH)`)
  expect(await run(page, `me.near`)).toBeNull()
  // One switch alone lights up for both, and goes off when Ana steps away.
  await placeAt(page, spot(-16, 10))
  await until(other, `T.st.mc[0]==1&&T.st.mc[1]==0`)
  await placeAt(page, spot(-10, 4))
  await until(other, `T.st.mc[0]==0`, 5000)
  await page.waitForTimeout(1000)
  expect(await run(page, `T.st.mc[4]`)).toBe(0)
  // Both together: it opens for both, and the lift takes them up.
  await placeAt(page, spot(-16, 10))
  await placeAt(other, spot(16, 10))
  for (const each of [page, other]) await until(each, `T.st.mc[4]==1&&T.st.done`)
  await goUp(page, 3)
  for (const each of [page, other]) await until(each, `T&&T.fl==2&&T.st.mc`)

  // The garrafa: Ana alone cannot lift it while Beto is there.
  await placeAt(page, `free(RX-16,10.8)`)
  await page.keyboard.press('e')
  expect(await run(page, `me.hold`)).toBe(1)
  await run(page, `{me.x+=1.2}`)
  await page.waitForTimeout(800)
  expect(await run(page, `[T.st.mc[2],T.st.mc[3],T.st.mc[5]]`)).toEqual([-160, 100, 0])
  // With Beto holding it too, it goes where they go, and into the pump.
  await run(page, `{me.x-=1.2}`)
  await placeAt(other, `free(RX-16,9.2)`)
  await expect(other.locator('#act')).toHaveText('Agarrar la garrafa')
  await other.keyboard.press('e')
  await until(page, `Net.list().find(a=>a.s.n=='Beto')?.s.ca===1`)
  await until(page, `T.st.mc[5]==1`)
  await until(other, `T.st.mc[5]==1`)
  await carryTo([page, other], 0, -9)
  for (const each of [page, other]) await until(each, `T.st.mc[4]==1&&T.st.done&&!me.hold`, 60_000)
  expect(await run(page, `[T.st.mc[2],T.st.mc[3]]`)).toEqual([0, -90])
  await goUp(page, 4)
  for (const each of [page, other]) await until(each, `T&&T.fl==3`)
  await context.close()
})

test('a fallen player is lifted by a friend in time, and loses a life when nobody comes', async ({ page, browser, service, problems }) => {
  test.setTimeout(120_000)
  const context = await browser.newContext()
  const other = await context.newPage()
  await bandIn(page, other, service, problems, 0)
  await run(page, sweep)
  await run(page, `setInterval(()=>{if(T)me.inv=99},200)`)

  // Beto falls: he waits where he is, with a countdown, and no life is spent yet.
  await run(other, `{me.inv=0;hurtMe(1e9)}`)
  await expect(other.locator('#dead p')).toContainText('Que alguien te levante')
  expect(await run(other, `me.dead>10`)).toBe(true)
  const where = await run<{ x: number; z: number }>(other, `({x:me.x,z:me.z})`)
  await until(page, `mates()[0].s.h==0`)
  // Ana goes to him and lifts him: two seconds, and he is up on the spot with the band's lives untouched.
  await placeAt(page, `free(${where.x + 1},${where.z})`)
  await expect(page.locator('#act')).toHaveText('Levantar a Beto')
  await page.keyboard.press('e')
  await until(other, `!me.dead`, 6000)
  expect(await run(other, `[Math.round(me.x),Math.round(me.z),T.deaths,lives()-used()]`)).toEqual([Math.round(where.x), Math.round(where.z), 0, 6])
  await expect(other.locator('#dead')).toBeHidden()

  // Beto falls again and Ana does not come: when the time runs out he is back at the lift, and the band has one life less.
  await run(other, `{me.inv=0;hurtMe(1e9)}`)
  await expect(other.locator('#dead p')).toContainText('Que alguien te levante')
  await run(other, `me.dead=1.5`)
  await until(other, `!me.dead`, 5000)
  expect(await run(other, `[me.z<-RH+6,T.deaths]`)).toEqual([true, 1])
  await until(page, `lives()-used()==5`)
  await context.close()
})

test('a solo player opens the switches with the held switch, carries the garrafa alone and gets up alone once per floor', async ({ page, service, problems }) => {
  test.setTimeout(120_000)
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, tunnels('solo', 1))
  await run(page, sweep)
  await until(page, `T.st.txt=='Pisá un botón y corré al otro: aguanta 10 s'`, 60_000)
  // One switch stays down for a while after she leaves it, long enough to run to the other.
  await placeAt(page, spot(-16, 10))
  await placeAt(page, spot(0, 10))
  await page.waitForTimeout(3000)
  expect(await run(page, `[T.st.mc[0],T.st.mc[4]]`)).toEqual([1, 0])
  await placeAt(page, spot(16, 10))
  await until(page, `T.st.mc[4]==1&&T.st.done`)

  // Down once on this floor: she gets up by herself with E, on the spot and without spending a life.
  await run(page, `{me.inv=0;hurtMe(1e9)}`)
  await expect(page.locator('#dead button')).toBeVisible()
  const where = await run<{ x: number; z: number }>(page, `({x:me.x,z:me.z})`)
  await page.keyboard.press('e')
  await expect(page.locator('#dead p')).toContainText('Te estás levantando')
  await until(page, `!me.dead`, 7000)
  expect(await run(page, `[Math.round(me.x),Math.round(me.z),T.deaths]`)).toEqual([Math.round(where.x), Math.round(where.z), 0])
  // A second time on the same floor she cannot: the button is gone and she goes back by the lift.
  await run(page, `{me.inv=0;hurtMe(1e9)}`)
  await expect(page.locator('#dead p')).toContainText('Volvés por el ascensor')
  await expect(page.locator('#dead button')).toBeHidden()
  await run(page, `me.dead=.5`)
  await until(page, `!me.dead&&T.deaths==1`)
  await run(page, `setInterval(()=>{if(T)me.inv=99},200)`)
  await goUp(page, 3)
  await until(page, `T.fl==2&&T.st.mc`)

  // The garrafa: alone she lifts it, walks slower with it, and puts it in the pump.
  const walk = `new Promise(r=>{const x=me.x;me.path=[{x:me.x+20,z:me.z}];setTimeout(()=>{me.path=[];r(me.x-x)},1000)})`
  await placeAt(page, `free(RX-16,10.8)`)
  const free = await run<number>(page, walk)
  await placeAt(page, `free(RX-16,10.8)`)
  await expect(page.locator('#act')).toHaveText('Agarrar la garrafa')
  await page.keyboard.press('e')
  await until(page, `T.st.mc[5]==1`)
  expect(await run<number>(page, walk)).toBeLessThan(free * 0.8)
  await carryTo([page], 0, -9)
  await until(page, `T.st.mc[4]==1&&T.st.done`, 60_000)
  await goUp(page, 4)
  await until(page, `T.fl==3`)
  // A new floor, a new chance to get up alone.
  await run(page, `{clearInterval(sweep);me.inv=0;hurtMe(1e9)}`)
  await expect(page.locator('#dead button')).toBeVisible()
})

test('two players in a raid stay inside the free plan of 100 messages a second', async ({ page, browser, service, problems }) => {
  test.setTimeout(120_000)
  const context = await browser.newContext()
  const other = await context.newPage()
  await bandIn(page, other, service, problems, 2)
  for (const each of [page, other]) await run(each, `setInterval(()=>{if(T)me.inv=99},200)`)
  // Ten seconds of the busiest part: enemies, the host's state, and the two carrying the garrafa.
  await placeAt(page, `free(RX-16,10.8)`)
  await placeAt(other, `free(RX-16,9.2)`)
  for (const each of [page, other]) await each.keyboard.press('e')
  const from = service.sent.length, start = Date.now()
  await carryTo([page, other], -4, 0)
  await page.waitForTimeout(Math.max(0, 10_000 - (Date.now() - start)))
  const sent = service.sent.slice(from)
  const seconds = (Date.now() - start) / 1000
  // Every message sent counts, and each broadcast counts once more for the one who gets it.
  const copies = sent.length + sent.filter((text) => text.includes('"broadcast"')).length
  expect(copies / seconds).toBeLessThan(100)
  expect(await run(page, `T.st.mc[5]`)).toBe(1)
  await context.close()
})

// Kills a boss next to the player (a raid one with rd) and returns the sets of the gear it dropped. A boss always drops two items.
const bossSets = (raid: boolean) =>
  `{const n=drops.length,m=mkMob(Object.keys(MOBS).find(k=>MOBS[k].boss),10,me.x+2,me.z,0);m.rd=${raid ? 1 : 0};mobs.push(m);killMob(m);drops.slice(n).filter(d=>d.g).map(d=>d.g.set||'')}`

test('each raid drops pieces of its own set only, and the street drops none', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  expect(await run(page, bossSets(false))).toEqual(['', ''])
  await run(page, strong)
  await enterRaid(page, 'Entrar')
  await clearFloor(page)
  // The reward for clearing the floor, and anything the floor's enemies dropped, is all from the Sereno's set (the street boss's drops stay in the street).
  const floor = await run<string[]>(page, `drops.filter(d=>d.g&&d.x>600).map(d=>d.g.set)`)
  expect(floor.length).toBeGreaterThan(0)
  expect(new Set(floor)).toEqual(new Set(['tuneles']))
  for (const rk of ['torre', 'tuneles', 'galpon', 'hospital', 'estadio']) {
    await run(page, `T.rk='${rk}'`)
    expect(await run(page, bossSets(true)), rk).toEqual([rk, rk])
  }
  await run(page, `T.rk='tuneles'`)
  // Every slot of every set has its own piece, with a body shape the character can wear.
  expect(await run(page, `Object.values(SETS).flatMap(S=>['arma','gorra','buzo','pant','zapas','cadena'].filter(s=>!(s=='arma'?WTYPE:GLOOK)[S.p[s]?.[0]]))`)).toEqual([])
})

test('wearing 2 and 4 pieces of a set applies its bonuses, shown in the item window and on the character', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  const wear = (n: number) => `{const sl=['gorra','buzo','pant','zapas','cadena'];for(const s of sl)delete P.eq[s];for(const s of sl.slice(0,${n})){let g;do g=mkGear(5,1,'torre');while(g.slot!=s);P.eq[s]=g}calc();rebuild();[D.def,D.dmg,D.mhp]}`
  // The same items without their set give the base: the ratios are only the set bonus.
  const base = `{const e={...P.eq},o={};for(const s in e)o[s]={...e[s],set:undefined};P.eq=o;calc();const r=[D.def,D.dmg,D.mhp];P.eq=e;calc();r}`
  for (const [n, def, dmg] of [[1, 1, 1], [2, 1.15, 1], [3, 1.15, 1], [4, 1.15, 1.12]]) {
    const on = await run<number[]>(page, wear(n))
    const off = await run<number[]>(page, base)
    expect(on[0] / off[0], `${n} piezas, defensa`).toBeCloseTo(def, 2)
    expect(on[1] / off[1], `${n} piezas, daño`).toBeCloseTo(dmg, 2)
    expect(on[2] / off[2], `${n} piezas, vida`).toBeCloseTo(n >= 4 ? 1.1 : 1, 1)
  }
  // The pieces are the set's colour on the body.
  expect(await run(page, `[me.a.look.hood,me.a.look.pants,me.a.look.shoe,me.a.look.cap]`)).toEqual(Array(4).fill('#e8b92f'))
  await run(page, `{ui.sel=null;ui.open('inv')}`)
  await page.getByRole('button', { name: 'Gorra de la azotea', exact: true }).first().click()
  const box = page.locator('#wb .set')
  await expect(box).toContainText('La pilcha del Capanga, tenés 4 de 6 puestas')
  await expect(box.locator('span.on')).toHaveText(['2 piezas: +15% de defensa', '4 piezas: +12% de daño y +10% de vida'])
  await page.getByRole('button', { name: 'Sacar' }).click()
  await until(page, `!P.eq.gorra`)
  await page.getByRole('button', { name: 'Campera del Capanga', exact: true }).first().click()
  await expect(box).toContainText('tenés 3 de 6 puestas')
  await expect(box.locator('span.on')).toHaveText(['2 piezas: +15% de defensa'])
  // El Estadio Olvidado's set: 2 pieces +10% damage, 4 pieces also +10% hits per second and +8% defence.
  const wearEstadio = (n: number) => `{const sl=['gorra','buzo','pant','zapas','cadena'];for(const s of sl)delete P.eq[s];for(const s of sl.slice(0,${n})){let g;do g=mkGear(5,1,'estadio');while(g.slot!=s);P.eq[s]=g}calc();[D.def,D.dmg,D.as]}`
  const baseAs = `{const e={...P.eq},o={};for(const s in e)o[s]={...e[s],set:undefined};P.eq=o;calc();const r=[D.def,D.dmg,D.as];P.eq=e;calc();r}`
  for (const [n, def, dmg, as] of [[1, 1, 1, 1], [2, 1, 1.1, 1], [4, 1.08, 1.1, 1.1]]) {
    const on = await run<number[]>(page, wearEstadio(n))
    const off = await run<number[]>(page, baseAs)
    expect([on[0] / off[0], on[1] / off[1], on[2] / off[2]].map((v) => +v.toFixed(2)), `${n} piezas del estadio`).toEqual([def, dmg, as])
  }
})

// Items saved before the sets have no set field. The character loads, keeps its gear and stats, and its window opens.
test('a character saved before the raid sets loads with its gear and opens its backpack', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  const old = (id: string, slot: string, b: string) => `{id:'${id}',slot:'${slot}',b:'${b}',n:'${b} de La Torre',q:3,lv:8,up:2,c:'#2f6fc4'}`
  await run(page, `{const o={...P,eq:{buzo:${old('a1', 'buzo', 'Buzo XXL')},arma:${old('a2', 'arma', 'Bate')}},inv:[${old('a3', 'gorra', 'Piluso')}]};const s=saves();s[slot]=o;localStorage['docta.v1']=JSON.stringify(s);mode='title'}`)
  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await expect(page.locator('#nm')).toHaveText('Ana')
  expect(await run(page, `[P.eq.buzo.n,P.eq.arma.n,me.a.look.hood,Object.keys(setBonus()).length,D.mhp>0]`)).toEqual(['Buzo XXL de La Torre', 'Bate de La Torre', '#2f6fc4', 0, true])
  await run(page, `{ui.sel=null;ui.open('inv')}`)
  await page.getByRole('button', { name: 'Piluso de La Torre +2', exact: true }).first().click()
  await expect(page.locator('#wb .box')).toContainText('Piluso de La Torre +2')
  await expect(page.locator('#wb .set')).toHaveCount(0)
})

// El Hospital Abandonado, the raid of Alta Córdoba: Doña Coca starts it, and it is finished alone and with two players.
// Five floors: waves, two switches, a hold with the garrafa, waves in gas, and La Jefa de Guardia on the roof.
const hospitalReady = `{let g;do g=mkGear(40,3);while(g.slot!='arma');g.up=9;P.eq.arma=g;P.lvl=Math.max(P.lvl,14);P.st.agu=400;calc();P.hp=D.mhp;rebuild();setInterval(()=>{if(T)me.inv=99},200)}`

// Walks up to Doña Coca in Alta Córdoba, talks to her with E and presses a button of the raid window.
async function enterHospital(page: Page, button: string) {
  await placeAt(page, `(()=>{const n=npcs.find(n=>n.rk=='hospital');return free(n.x+1.4,n.z+1.4)})()`)
  expect(await run(page, `[me.near?.t,zoneAt(me.x,me.z)]`)).toEqual(['Hablar con Doña Coca', 'alta'])
  await page.keyboard.press('e')
  await expect(page.locator('#wt')).toHaveText('El Hospital Abandonado')
  await page.getByRole('button', { name: button }).first().click()
  await until(page, `T&&T.rk=='hospital'&&T.fl==0`)
}

// What everyone takes home: the raid counted, and only pieces of the hospital's own set from the raid.
const takenHome = `[T,P.raids,[...new Set(P.inv.filter(g=>g.set).map(g=>g.set))]]`

test('a solo player starts El Hospital Abandonado from Doña Coca and finishes its five floors and its boss', async ({ page, service, problems }) => {
  test.setTimeout(180_000)
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, hospitalReady)
  await enterHospital(page, 'Entrar')
  expect(await run(page, `[RD.floors.length,RD.diff[T.df].n,SETS[T.rk].n]`)).toEqual([5, 'Normal', 'La pilcha de la guardia'])
  await run(page, sweep)
  await until(page, `T.st.done`, 60_000)
  await goUp(page)

  // Rayos: alone, one switch stays down long enough to run to the other.
  await until(page, `T.fl==1&&T.st.txt=='Pisá un botón y corré al otro: aguanta 10 s'`, 60_000)
  await placeAt(page, spot(-16, 10))
  await placeAt(page, spot(16, 10))
  await until(page, `T.st.mc[4]==1&&T.st.done`)
  await goUp(page, 3)

  // Terapia intensiva: alone she lifts the garrafa and takes it to the generator.
  await until(page, `T.fl==2&&T.st.mc`)
  await placeAt(page, `free(RX-16,10.8)`)
  await expect(page.locator('#act')).toHaveText('Agarrar la garrafa')
  await page.keyboard.press('e')
  await until(page, `T.st.mc[5]==1`)
  await carryTo([page], 0, -9)
  await until(page, `T.st.mc[4]==1&&T.st.done`, 60_000)
  await goUp(page, 4)
  await until(page, `T.fl==3`)
  await until(page, `T.st.done`, 60_000)
  await goUp(page, 5)

  // The roof: La Jefa de Guardia goes through her three phases as her health drops.
  await until(page, `T.fl==4`)
  await run(page, `clearInterval(sweep)`)
  const bag = await run<number>(page, 'P.inv.length')
  await bossOut(page)
  await expect(page.locator('#rh p')).toContainText('La Jefa de Guardia · Fase 1 de 3')
  await run(page, `{const b=${boss};b.hp=b.mhp*.6}`)
  await until(page, `T.st.ph==1`)
  await expect(page.locator('#bn')).toContainText('Código azul')
  await run(page, `{const b=${boss};b.hp=b.mhp*.3}`)
  await until(page, `T.st.ph==2`)
  await expect(page.locator('#bn')).toContainText('Apagón')
  await run(page, sweep)
  await until(page, `T.st.done`, 60_000)
  // Everything the boss and the roof dropped is from the hospital's set.
  const sets = await run<string[]>(page, `[...drops.filter(d=>d.g&&d.x>600).map(d=>d.g.set),...P.inv.slice(${bag}).map(g=>g.set)]`)
  expect(sets.length).toBeGreaterThanOrEqual(5)
  expect(new Set(sets)).toEqual(new Set(['hospital']))
  await goUp(page, 'Bajar con el botín')
  await until(page, `!T`)
  expect(await run(page, takenHome)).toEqual([null, 1, ['hospital']])
})

test('two players in a band finish El Hospital Abandonado together, switches and garrafa included', async ({ page, browser, service, problems }) => {
  test.setTimeout(240_000)
  const context = await browser.newContext()
  const other = await context.newPage()
  for (const each of [page, other]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(other, 'Beto')
  await until(page, `Net.list().some(a=>a.s?.n=='Beto')`)
  await page.keyboard.press('g')
  await page.getByRole('button', { name: 'A la banda' }).click()
  await page.keyboard.press('Escape')
  await other.locator('#ask [data-a=yes]').click()
  await until(page, `Net.mates().length==1`)
  for (const each of [page, other]) await run(each, hospitalReady)
  await enterHospital(page, 'Entrar')
  await enterHospital(other, 'Entrar con la banda')
  await until(page, `mates().length==1`)
  expect(await run(other, `isHost()`)).toBe(false)
  await run(page, sweep)

  for (const each of [page, other]) await until(each, `T.st.done`, 60_000)
  await goUp(page)
  // Rayos: both switches at the same time.
  for (const each of [page, other]) await until(each, `T.fl==1&&T.st.txt=='Pisen los dos botones a la vez'`, 60_000)
  await placeAt(page, spot(-16, 10))
  await placeAt(other, spot(16, 10))
  for (const each of [page, other]) await until(each, `T.st.mc[4]==1&&T.st.done`)
  await goUp(page, 3)
  // Terapia intensiva: the garrafa between the two of them.
  for (const each of [page, other]) await until(each, `T.fl==2&&T.st.mc`)
  await placeAt(page, `free(RX-16,10.8)`)
  await placeAt(other, `free(RX-16,9.2)`)
  for (const each of [page, other]) await each.keyboard.press('e')
  await until(page, `T.st.mc[5]==1`)
  await carryTo([page, other], 0, -9)
  for (const each of [page, other]) await until(each, `T.st.mc[4]==1&&T.st.done`, 60_000)
  await goUp(page, 4)
  for (const each of [page, other]) await until(each, `T.fl==3&&T.st.done`, 60_000)
  await goUp(page, 5)
  // The roof: Beto sees the boss's floor clean as Ana does, and both go down with the loot.
  for (const each of [page, other]) await until(each, `T.fl==4&&T.st.done`, 60_000)
  for (const each of [page, other]) await goUp(each, 'Bajar con el botín')
  for (const each of [page, other]) {
    await until(each, `!T`)
    expect(await run(each, takenHome)).toEqual([null, 1, ['hospital']])
  }
  await context.close()
})

// El Estadio Olvidado, the raid of Alberdi: El Utilero Ramón starts it, and it is finished alone and with two players.
// Five floors against El Coronel's troops: waves, two light towers, a hold with the garrafa, waves in flare smoke, and El Sargento Bombo on the pitch.
const estadioReady = `{let g;do g=mkGear(40,3);while(g.slot!='arma');g.up=9;P.eq.arma=g;P.lvl=Math.max(P.lvl,16);P.st.agu=400;calc();P.hp=D.mhp;rebuild();setInterval(()=>{if(T)me.inv=99},200)}`

// Walks up to El Utilero Ramón in Alberdi, talks to him with E and presses a button of the raid window.
async function enterEstadio(page: Page, button: string) {
  await placeAt(page, `(()=>{const n=npcs.find(n=>n.rk=='estadio');return free(n.x+1.4,n.z+1.4)})()`)
  expect(await run(page, `[me.near?.t,zoneAt(me.x,me.z)]`)).toEqual(['Hablar con El Utilero Ramón', 'alberdi'])
  await page.keyboard.press('e')
  await expect(page.locator('#wt')).toHaveText('El Estadio Olvidado')
  await page.getByRole('button', { name: button }).first().click()
  await until(page, `T&&T.rk=='estadio'&&T.fl==0`)
}

test('a solo player starts El Estadio Olvidado from El Utilero Ramón and finishes its five floors and its boss', async ({ page, service, problems }) => {
  test.setTimeout(180_000)
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, estadioReady)
  await enterEstadio(page, 'Entrar')
  expect(await run(page, `[RD.floors.length,RD.diff[T.df].n,SETS[T.rk].n,RAIDS[T.rk].t]`)).toEqual([5, 'Normal', 'La pilcha del Sargento', '14 a 22'])
  await run(page, sweep)
  await until(page, `T.st.done`, 60_000)
  await goUp(page)

  // La popular: alone, one light tower stays on long enough to run to the other.
  await until(page, `T.fl==1&&T.st.txt=='Pisá un botón y corré al otro: aguanta 10 s'`, 60_000)
  await placeAt(page, spot(-16, 10))
  await placeAt(page, spot(16, 10))
  await until(page, `T.st.mc[4]==1&&T.st.done`)
  await goUp(page, 3)

  // Los vestuarios: alone she lifts the garrafa and takes it to the boiler.
  await until(page, `T.fl==2&&T.st.mc`)
  await placeAt(page, `free(RX-16,10.8)`)
  await expect(page.locator('#act')).toHaveText('Agarrar la garrafa')
  await page.keyboard.press('e')
  await until(page, `T.st.mc[5]==1`)
  await carryTo([page], 0, -9)
  await until(page, `T.st.mc[4]==1&&T.st.done`, 60_000)
  await goUp(page, 4)
  await until(page, `T.fl==3`)
  await until(page, `T.st.done`, 60_000)
  await goUp(page, 5)

  // The pitch: El Sargento Bombo goes through his three phases as his health drops.
  await until(page, `T.fl==4`)
  await run(page, `clearInterval(sweep)`)
  // Pieces dropped next to the player are picked up at once, so the pitch's loot is what is on the floor plus what went into the backpack here.
  await run(page, `window.inv0=P.inv.length`)
  await bossOut(page)
  await expect(page.locator('#rh p')).toContainText('El Sargento Bombo · Fase 1 de 3')
  await run(page, `{const b=${boss};b.hp=b.mhp*.6}`)
  await until(page, `T.st.ph==1`)
  await expect(page.locator('#bn')).toContainText('Refuerzos de la tribuna')
  await run(page, `{const b=${boss};b.hp=b.mhp*.3}`)
  await until(page, `T.st.ph==2`)
  await expect(page.locator('#bn')).toContainText('Lluvia de bengalas')
  await run(page, sweep)
  await until(page, `T.st.done`, 60_000)
  // Everything the boss and the pitch dropped is from the stadium's set.
  const sets = await run<string[]>(page, `[...drops.filter(d=>d.g&&d.x>600).map(d=>d.g.set),...P.inv.slice(inv0).map(g=>g.set)]`)
  expect(sets.length).toBeGreaterThanOrEqual(5)
  expect(new Set(sets)).toEqual(new Set(['estadio']))
  await goUp(page, 'Bajar con el botín')
  await until(page, `!T`)
  expect(await run(page, takenHome)).toEqual([null, 1, ['estadio']])
})

test('two players in a band finish El Estadio Olvidado together, light towers and garrafa included', async ({ page, browser, service, problems }) => {
  test.setTimeout(240_000)
  const context = await browser.newContext()
  const other = await context.newPage()
  for (const each of [page, other]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(other, 'Beto')
  await until(page, `Net.list().some(a=>a.s?.n=='Beto')`)
  await page.keyboard.press('g')
  await page.getByRole('button', { name: 'A la banda' }).click()
  await page.keyboard.press('Escape')
  await other.locator('#ask [data-a=yes]').click()
  await until(page, `Net.mates().length==1`)
  for (const each of [page, other]) await run(each, estadioReady)
  await enterEstadio(page, 'Entrar')
  await enterEstadio(other, 'Entrar con la banda')
  await until(page, `mates().length==1`)
  expect(await run(other, `isHost()`)).toBe(false)
  await run(page, sweep)

  for (const each of [page, other]) await until(each, `T.st.done`, 60_000)
  await goUp(page)
  // La popular: both light towers at the same time.
  for (const each of [page, other]) await until(each, `T.fl==1&&T.st.txt=='Pisen los dos botones a la vez'`, 60_000)
  await placeAt(page, spot(-16, 10))
  await placeAt(other, spot(16, 10))
  for (const each of [page, other]) await until(each, `T.st.mc[4]==1&&T.st.done`)
  await goUp(page, 3)
  // Los vestuarios: the garrafa between the two of them.
  for (const each of [page, other]) await until(each, `T.fl==2&&T.st.mc`)
  await placeAt(page, `free(RX-16,10.8)`)
  await placeAt(other, `free(RX-16,9.2)`)
  for (const each of [page, other]) await each.keyboard.press('e')
  await until(page, `T.st.mc[5]==1`)
  await carryTo([page, other], 0, -9)
  for (const each of [page, other]) await until(each, `T.st.mc[4]==1&&T.st.done`, 60_000)
  await goUp(page, 4)
  for (const each of [page, other]) await until(each, `T.fl==3&&T.st.done`, 60_000)
  await goUp(page, 5)
  // The pitch: Beto sees the boss's floor clean as Ana does, and both go out with the loot.
  for (const each of [page, other]) await until(each, `T.fl==4&&T.st.done`, 60_000)
  for (const each of [page, other]) await goUp(each, 'Bajar con el botín')
  for (const each of [page, other]) {
    await until(each, `!T`)
    expect(await run(each, takenHome)).toEqual([null, 1, ['estadio']])
  }
  await context.close()
})

// Walks up to Don Cacho at the used-car lot in Güemes and opens his window with E.
async function openLot(page: Page) {
  if (await page.locator('#wt').isVisible()) await page.keyboard.press('Escape')
  await placeAt(page, `(()=>{const n=npcs.find(n=>n.id=='autos');return free(n.x+1.4,n.z+1.4)})()`)
  expect(await run(page, `[me.near?.t,zoneAt(me.x,me.z)]`)).toEqual(['Hablar con Don Cacho', 'guemes'])
  await page.keyboard.press('e')
  await expect(page.locator('#wt')).toHaveText('Usados Don Cacho')
}
const car = (page: Page, name: string) => page.locator('#wb .li', { hasText: name }).getByRole('button')

test('the used-car lot sells each classic car from its level, one player owns all three, picks the active one, and it is saved', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  // Three different models on the lot, and none parked yet.
  expect(await run(page, `[Cars.show.length,new Set(Cars.show.map(o=>o.geometry.attributes.position.count)).size,Cars.m]`)).toEqual([3, 3, null])
  await run(page, `{P.$=50000;P.lvl=19}`)
  await openLot(page)
  for (const [name, lv] of [['El Unito', 20], ['El Dunita', 30], ['El Doce', 40]] as const) {
    await expect(page.locator('#wb .li', { hasText: name })).toContainText(`Te lo vendo cuando seas nivel ${lv}.`)
    await expect(car(page, name)).toHaveText(`Nivel ${lv}`)
    await expect(car(page, name)).toBeDisabled()
  }
  await expect(page.locator('#wb')).toContainText('Liviano y rápido')
  await expect(page.locator('#wb')).toContainText('Estable y con un baúl enorme')
  await expect(page.locator('#wb')).toContainText('Lento pero duro como una piedra')

  for (const [name, key, lv, next] of [['El Unito', 'unito', 20, 'El Dunita'], ['El Dunita', 'dunita', 30, 'El Doce'], ['El Doce', 'doce', 40, '']] as const) {
    await run(page, `P.lvl=${lv - 1}`)
    await openLot(page)
    await expect(car(page, name)).toBeDisabled()
    await run(page, `P.lvl=${lv}`)
    await openLot(page)
    if (next) await expect(car(page, next)).toBeDisabled()
    await car(page, name).click()
    await until(page, `P.cars.includes('${key}')&&P.car=='${key}'&&Cars.k=='${key}'`)
    await expect(car(page, name)).toHaveText('Lo usás')
  }
  expect(await run(page, `[P.cars,P.car,P.$]`)).toEqual([['unito', 'dunita', 'doce'], 'doce', 26000])

  await car(page, 'El Unito').click()
  await until(page, `P.car=='unito'&&Cars.k=='unito'`)
  await expect(car(page, 'El Doce')).toHaveText('Usar este')
  expect(await run(page, `[Cars.m.position.x,Cars.m.position.z]`)).toEqual([-123, 77.2])

  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await until(page, `mode=='play'&&Cars.k=='unito'`)
  expect(await run(page, `[P.cars,P.car,P.$]`)).toEqual([['unito', 'dunita', 'doce'], 'unito', 26000])
})

test('a character saved before the used-car lot loads with no cars and can buy one', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{const o={...P,lvl:25,$:5000};delete o.cars;delete o.car;const s=saves();s[slot]=o;localStorage['docta.v1']=JSON.stringify(s);mode='title'}`)
  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await until(page, `mode=='play'&&P.lvl==25`)
  expect(await run(page, `[P.cars,P.car,Cars.m]`)).toEqual([undefined, undefined, null])
  await openLot(page)
  await car(page, 'El Unito').click()
  await until(page, `P.car=='unito'`)
  expect(await run(page, `[P.cars,P.$]`)).toEqual([['unito'], 1000])
})

// Driving. A straight street toward +x, outside any safe zone, where the longest car fits for 30 units, and the player owns all three cars.
const road = `{P.lvl=40;P.cars=['unito','dunita','doce'];P.car='unito';const q=(()=>{for(let r=4;r<200;r++)for(let a=0;a<r*8;a++){const x=Math.floor(2+Math.cos(a/r/8*6.283)*r)+.5,z=Math.floor(8+Math.sin(a/r/8*6.283)*r)+.5
  if(!safeAt(x,z)&&!safeAt(x+30,z)&&[0,6,12,18,24,30].every(e=>carFits(x+e,z,Math.PI/2,'doce')))return{x,z}}})();window.road=q;P.cp=[q.x,q.z,Math.PI/2]}`
// The player stands beside the parked car and gets in with E.
async function getIn(page: Page, name: string) {
  await placeAt(page, `(()=>{const[x,z]=Cars.spot();return free(x,z+2)})()`)
  expect(await run(page, `me.near?.t`)).toBe(`Manejar ${name}`)
  await page.keyboard.press('e')
  await until(page, `!!me.drive`)
}
// Gets out with E, on a free spot near the car reached without crossing a wall.
async function getOut(page: Page) {
  await until(page, `me.near?.t=='Bajarse del auto'`)
  await page.keyboard.press('e')
  await until(page, `!me.drive`)
  expect(await run(page, `{const[x,z]=Cars.spot();[!blocked(me.x,me.z),!roomAt(me.x,me.z),lineFree({x,z},me),Math.hypot(x-me.x,z-me.z)<4.5]}`)).toEqual([true, true, true, true])
}

test('a player gets in their car with E, drives with the keys, honks, gets out on a free spot, each car handles differently, it never enters a house or a raid, and T recovers it', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, road)
  const went: Record<string, number> = {}
  const hurt: Record<string, number> = {}
  for (const [key, name] of [['unito', 'El Unito'], ['dunita', 'El Dunita'], ['doce', 'El Doce']] as const) {
    await run(page, `{P.car='${key}';P.cp=[road.x,road.z,Math.PI/2]}`)
    await getIn(page, name)
    await until(page, `me.a.seated=='s'&&Cars.m.position.x==me.x&&me.drive.k=='${key}'`)
    // Shift and skills do nothing at the wheel.
    await page.keyboard.press('Shift')
    expect(await run(page, `[!!me.roll,me.roN||0]`)).toEqual([false, 0])
    await page.keyboard.down('ArrowUp')
    await page.waitForTimeout(1000)
    await page.keyboard.up('ArrowUp')
    expect(await run<number>(page, `me.x-road.x`)).toBeGreaterThan(1)
    await until(page, `me.drive.v==0`, 5_000)
    // The same second at full throttle from the same spot, in fixed steps so the frame rate does not count.
    went[key] = await run<number>(page, `{const s={x:me.x,z:me.z};Object.assign(me,{x:road.x,z:road.z});Object.assign(me.drive,{f:Math.PI/2,v:0,vx:0,vz:0});keys.ArrowUp=1;for(let i=0;i<60;i++)stepCar(1/60);keys.ArrowUp=0;const d=me.x-road.x;Object.assign(me,s);Object.assign(me.drive,{v:0,vx:0,vz:0});d}`)
    // Toughness: what the same blow takes from the driver.
    hurt[key] = await run<number>(page, `{const r=Math.random;Math.random=()=>.5;me.inv=0;P.hp=D.mhp;hurtMe(60,{});Math.random=r;D.mhp-P.hp}`)
    await getOut(page)
  }
  expect(went.unito).toBeGreaterThan(went.dunita)
  expect(went.dunita).toBeGreaterThan(went.doce)
  expect(hurt.unito).toBeGreaterThan(hurt.dunita)
  expect(hurt.dunita).toBeGreaterThan(hurt.doce)

  // Steering left while going forward turns the nose; the horn sounds with H; it stays where it was left, also after a reload.
  await run(page, `{P.car='unito';P.cp=[road.x,road.z,Math.PI/2]}`)
  await getIn(page, 'El Unito')
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(400)
  await page.keyboard.down('ArrowLeft')
  await page.waitForTimeout(300)
  await page.keyboard.up('ArrowLeft')
  await page.keyboard.up('ArrowUp')
  expect(await run<number>(page, `me.drive.f`)).toBeGreaterThan(Math.PI / 2 + 0.1)
  await page.keyboard.press('h')
  expect(await run(page, `[me.hn,bubbles.some(b=>b.o==me&&b.t=='¡Piii!')]`)).toEqual([1, true])
  await until(page, `me.drive.v==0`, 5_000)
  await getOut(page)
  const left = await run<number[]>(page, `P.cp.map(v=>+v.toFixed(2))`)
  await run(page, `save()`)
  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await until(page, `mode=='play'&&Cars.k=='unito'`)
  expect(await run(page, `[Cars.m.position.x,Cars.m.position.z].map(v=>+v.toFixed(2))`)).toEqual(left.slice(0, 2))
  await run(page, road)
  // In front of an open house door, nose in: the car stops at the wall and never gets inside.
  await run(page, `{const d=window.theDoor=W.doors.find(d=>d.r.k=='casa'&&!d.lock&&!d.open&&!d.hz);d.open=1;setDoor(d);const r=d.r,out=d.x<(r.x0+r.x1)/2,x=out?r.x0-3.2:r.x1+3.2,f=out?Math.PI/2:-Math.PI/2;P.cp=carSpot(x,d.z,f,'unito');P.cp[2]=f
    window.inside=0;clearInterval(window.watch);window.watch=setInterval(()=>{if(me.drive&&(roomAt(me.x,me.z)||me.room))inside=1},16)}`)
  expect(await run(page, `Math.abs(wrap(P.cp[2]-(theDoor.x<(theDoor.r.x0+theDoor.r.x1)/2?Math.PI/2:-Math.PI/2)))<.01`)).toBe(true)
  await getIn(page, 'El Unito')
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(1500)
  await page.keyboard.up('ArrowUp')
  expect(await run(page, `[inside,carFits(me.x,me.z,me.drive.f,'unito')]`)).toEqual([0, true])
  await getOut(page)

  // Beside the raid's gatekeeper, E only gets out of the car, and a raid never starts at the wheel.
  await getIn(page, 'El Unito')
  await run(page, `{const n=npcs.find(n=>n.rk=='hospital'),q=carSpot(n.x,n.z,0,'unito');Object.assign(me,{x:q[0],z:q[1]});me.drive.f=q[2]}`)
  await until(page, `me.near?.t=='Bajarse del auto'`)
  await run(page, `towerStart('x',20,0,0,0,'hospital')`)
  expect(await run(page, `[!!T,!!me.drive]`)).toEqual([false, true])
  await getOut(page)

  // Wedged against a wall where it cannot move or turn: T puts it on the nearest free spot, and it drives again.
  await run(page, `{const q=(()=>{for(let r=2;r<200;r++)for(let a=0;a<r*8;a++){const x=Math.floor(road.x+Math.cos(a/r/8*6.283)*r)+.5,z=Math.floor(road.z+Math.sin(a/r/8*6.283)*r)+.5
    if(!blocked(x,z)&&!roomAt(x,z)&&!safeAt(x,z)&&[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]].every(([u,v])=>!carFits(x+u,z+v,0,'unito')&&!carFits(x+u,z+v,.3,'unito')&&!carFits(x+u,z+v,-.3,'unito')))return{x,z}}})();
    Object.assign(me,{x:q.x,z:q.z,path:[],tgt:null});me.drive={k:'unito',f:0,v:0,vx:0,vz:0};window.wedge=q}`)
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(500)
  await page.keyboard.up('ArrowUp')
  expect(await run<number>(page, `Math.hypot(me.x-wedge.x,me.z-wedge.z)`)).toBeLessThan(0.3)
  await page.keyboard.press('t')
  expect(await run(page, `carFits(me.x,me.z,me.drive.f,'unito')`)).toBe(true)
  await run(page, `window.from={x:me.x,z:me.z}`)
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(500)
  await page.keyboard.up('ArrowUp')
  expect(await run<number>(page, `Math.hypot(me.x-from.x,me.z-from.z)`)).toBeGreaterThan(0.5)
  await until(page, `me.drive.v==0`, 5_000)
  await getOut(page)

  // Far from the car, T brings it beside the player, so it is never lost.
  await placeAt(page, `free(road.x+60,road.z+40)`)
  await page.keyboard.press('t')
  expect(await run(page, `{const[x,z,f]=Cars.spot();[Math.hypot(x-me.x,z-me.z)<8,carFits(x,z,f,'unito')]}`)).toEqual([true, true])
})

// On a phone the stick drives and the buttons get in, honk and get out. Another player sees the car move, hears the horn and is never hurt or pushed.
test('a player on a phone drives with the stick and buttons, and another player sees the car pass through them unharmed', async ({ page, browser, service, problems }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const phone = await context.newPage()
  for (const each of [page, phone]) await open(each, service, problems)
  await create(page, 'Beto')
  await create(phone, 'Ana')
  await run(phone, road)
  await until(page, `Net.list().some(a=>a.s?.n=='Ana'&&a.a)`)
  await placeAt(phone, `(()=>{const[x,z]=Cars.spot();return free(x,z+2)})()`)
  await expect(phone.locator('#act')).toHaveText('Manejar El Unito')
  await phone.locator('#act').tap()
  await until(phone, `!!me.drive`)
  await expect(phone.locator('#sk [data-horn]')).toBeVisible()
  // Beto stands in the way, 8 units ahead.
  await run(page, `{const[x,z]=[${await run<number>(phone, 'road.x')}+8,${await run<number>(phone, 'road.z')}];Object.assign(me,{x,z,path:[],tgt:null});window.at={x,z};P.hp=D.mhp}`)
  await until(page, `Cars.o.size==1&&Net.list().find(a=>a.s.n=='Ana').a.seated=='s'`)
  const x0 = await run<number>(page, `[...Cars.o.values()][0].position.x`)
  // The stick pushed toward the right of the screen and down, which is +x in the world: the car drives that way, through Beto.
  const box = (await phone.locator('#joy').boundingBox())!
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2
  await phone.mouse.move(cx, cy)
  await phone.mouse.down()
  await phone.mouse.move(cx + box.width * 0.35, cy + box.height * 0.35, { steps: 4 })
  await until(phone, `me.x>road.x+14`, 8_000)
  await phone.mouse.up()
  await until(page, `[...Cars.o.values()][0].position.x>${x0}+10`)
  expect(await run(page, `[P.hp==D.mhp,Math.hypot(me.x-at.x,me.z-at.z)<.05]`)).toEqual([true, true])
  await phone.locator('#sk [data-horn]').tap()
  await until(page, `bubbles.some(b=>b.t=='¡Piii!'&&b.o.s?.n=='Ana')`)
  await until(phone, `me.drive.v==0`, 5_000)
  await expect(phone.locator('#act')).toHaveText('Bajarse del auto')
  await phone.locator('#act').tap()
  await until(phone, `!me.drive&&!blocked(me.x,me.z)`)
  // Parked, it stays where Ana left it.
  const [px, pz] = await run<number[]>(phone, `P.cp`)
  await until(page, `{const o=[...Cars.o.values()][0];Cars.o.size==1&&!Net.list().find(a=>a.s.n=='Ana').a.seated&&Math.hypot(o.position.x-${px},o.position.z-${pz})<.2}`)
  await context.close()
})

// Passengers. Ana drives; Beto, of her band, gets in at once; Caro, who is not, asks and Ana lets her in.
async function besideCar(page: Page, driver: Page) {
  const [x, z] = await run<number[]>(driver, `[me.x,me.z]`)
  await placeAt(page, `free(${x},${z}+2)`)
}
async function rideIn(page: Page, driver: Page) {
  await besideCar(page, driver)
  await until(page, `me.near?.t=='Subirse al auto de Ana'`)
  await page.keyboard.press('e')
}
// Out of the car on a free spot, reached from the car without crossing a wall.
const outFree = (x: number, z: number) => `[!me.ride,!blocked(me.x,me.z),!roomAt(me.x,me.z),lineFree({x:${x},z:${z}},me),Math.hypot(${x}-me.x,${z}-me.z)<4.5]`
// Ana drives forward a moment and waits for the car to stop.
async function drive(page: Page, ms: number) {
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(ms)
  await page.keyboard.up('ArrowUp')
  await until(page, `me.drive.v==0`, 8_000)
}

test('two friends ride in a car and see each other, a third player sees it move smoothly, everyone gets out on a free spot, and the car stays parked there for all', async ({ page, browser, service, problems }) => {
  test.setTimeout(150_000)
  const [beto, caro] = await Promise.all([1, 2].map(async () => (await browser.newContext()).newPage()))
  for (const each of [page, beto, caro]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(beto, 'Beto')
  await create(caro, 'Caro')
  await until(page, `Net.list().filter(a=>a.s?.n).length==2`)
  await run(page, `Net.invite(Net.list().find(a=>a.s.n=='Beto').id,'b')`)
  await beto.locator('#ask [data-a=yes]').click()
  await until(page, `Net.mates().length==1`)
  await run(page, road)
  await getIn(page, 'El Unito')

  // Beto, of her band, gets in with E without asking, and sits beside her: both see each other inside.
  await rideIn(beto, page)
  await until(beto, `!!me.ride&&me.near?.t=='Bajarse del auto'`)
  await until(page, `me.pa.length==1&&Net.list().find(a=>a.s.n=='Beto').a?.seated=='s'`)
  const inCar = (who: string) => `(()=>{const a=Net.list().find(a=>a.s.n=='${who}');return a?.a?Math.hypot(a.a.root.position.x-me.x,a.a.root.position.z-me.z):99})()`
  await until(page, `${inCar('Beto')}<1.2`)
  await until(beto, `{const o=[...Cars.o.values()][0];o&&Math.hypot(me.a.root.position.x-o.position.x,me.a.root.position.z-o.position.z)<1.2&&Math.hypot(Net.list().find(a=>a.s.n=='Ana').a.root.position.x-o.position.x,Net.list().find(a=>a.s.n=='Ana').a.root.position.z-o.position.z)<1.2}`)

  // A passenger cannot drive: Beto's keys move nothing.
  const still = await run<number>(page, `me.x`)
  await beto.keyboard.down('ArrowUp')
  await beto.waitForTimeout(600)
  await beto.keyboard.up('ArrowUp')
  expect(await run(beto, `[!me.drive,!!me.ride]`)).toEqual([true, true])
  expect(await run<number>(page, `me.x`)).toBe(still)

  // Caro waits 14 units ahead. Every frame she draws the car a short step further: smooth, not jumping from message to message.
  const [rx, rz] = await run<number[]>(page, `[road.x,road.z]`)
  await placeAt(caro, `free(${rx}+14,${rz}+4)`)
  await until(caro, `Cars.o.size==1`)
  await run(caro, `{window.seen=[];const f=()=>{const o=[...Cars.o.values()][0];if(o)seen.push(o.position.x);if(seen.length<600)requestAnimationFrame(f)};f()}`)
  await drive(page, 1500)
  await until(beto, `Math.abs(me.x-${await run<number>(page, 'me.x')})<1`)
  const [moved, steps, biggest] = await run<number[]>(caro, `{const d=seen.slice(1).map((x,i)=>x-seen[i]);[seen.at(-1)-seen[0],d.filter(v=>v>.01).length,Math.max(...d.map(Math.abs))]}`)
  expect(moved).toBeGreaterThan(8)
  expect(steps).toBeGreaterThan(25)
  expect(biggest).toBeLessThan(1.2)
  // Caro also sees Beto seated in the moving car.
  await until(caro, `{const o=[...Cars.o.values()][0],b=Net.list().find(a=>a.s.n=='Beto').a;b?.seated=='s'&&Math.hypot(b.root.position.x-o.position.x,b.root.position.z-o.position.z)<1.2}`)

  // Caro is not in the band: she asks, Ana lets her in.
  await rideIn(caro, page)
  await expect(page.locator('#ask')).toContainText('Caro quiere subirse a tu auto')
  await page.locator('#ask [data-a=yes]').click()
  await until(caro, `!!me.ride`)
  await until(page, `me.pa.length==2&&${inCar('Caro')}<1.2`)
  await drive(page, 800)
  const [ax, az] = await run<number[]>(page, `[me.x,me.z]`)
  for (const each of [beto, caro]) await until(each, `Math.hypot(me.x-${ax},me.z-${az})<1`)

  // Beto gets out with E on a free spot; Ana's car keeps Caro and lets his seat go.
  await beto.keyboard.press('e')
  await until(beto, `!me.ride`)
  expect(await run(beto, outFree(ax, az))).toEqual([true, true, true, true, true])
  await until(page, `me.pa.length==1&&Net.list().find(a=>a.s.n=='Beto').a.seated!='s'`, 15_000)
  // Ana gets out: Caro is put out too, on a free spot.
  await getOut(page)
  await until(caro, `!me.ride`)
  expect(await run(caro, outFree(ax, az))).toEqual([true, true, true, true, true])
  // The others see Ana's car parked where she left it.
  const [px, pz] = await run<number[]>(page, `P.cp`)
  for (const each of [beto, caro]) await until(each, `{const o=Cars.o.get(Net.list().find(a=>a.s.n=='Ana').id);o&&Math.hypot(o.position.x-${px},o.position.z-${pz})<.2}`)
  for (const each of [beto, caro]) await each.context().close()
})

// Nothing of a seated rider shows outside the car: every point of the body, head, and any hat on any hair is under the car's roof, glass or body,
// and the wings and weapon are hidden while riding. The car's height is sampled from above every 5 cm; a point the car does not cover is outside.
// Returns how far the worst point sticks out (negative: all inside).
const sticksOut = (car: string) => `{const o=Cars.put('${car}',0,0,0),R=new THREE.Raycaster(),V=new THREE.Vector3(),down=new THREE.Vector3(0,-1,0),hull=[o,o.children[1]],H=new Map(),q=v=>Math.round(v*20);o.updateMatrixWorld(true);let worst=-9
  for(let x=-24;x<=24;x++)for(let z=-50;z<=50;z++){R.set(new THREE.Vector3(x/20,9,z/20),down);const h=R.intersectObjects(hull,false)[0];if(h)H.set(x+','+z,h.point.y)}
  const shown=m=>{for(let p=m;p;p=p.parent)if(!p.visible)return false;return true},W=Object.values(WTYPE)
  const check=root=>root.traverse(m=>{if(!m.isMesh||!shown(m))return;const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){V.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);const h=H.get(q(V.x)+','+q(V.z));worst=Math.max(worst,h==null?9:V.y-h)}})
  ;HATS.flatMap(hat=>[DEF.hair,'afro','mohawk','bun','rasta','long'].map(hair=>({hat,hair}))).forEach((look,n)=>{for(let i=0;i<4;i++){const A=new Actor({...DEF,...look,w:W[(n+i)%W.length]});A.setWings('graf');scene.add(A.root);A.seated='s';A.sh=.5;for(let f=0;f<30;f++){Cars.sit(A,o,i);A.anim(1/30,0)}A.root.updateMatrixWorld(true);check(A.root);A.dispose()}})
  scene.remove(o);+worst.toFixed(3)}`

test('a rider of any look, with wings and any weapon, stays inside El Unito, El Dunita and El Doce, head under the roof', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  for (const car of ['unito', 'dunita', 'doce']) {
    const worst = await run<number>(page, sticksOut(car))
    expect(worst, `${car}: a rider sticks out by ${worst}`).toBeLessThan(0)
  }
})

test('a car takes three passengers at most, and a passenger is put out safely when the driver disconnects or dies', async ({ page, browser, service, problems }) => {
  test.setTimeout(90_000)
  const beto = await (await browser.newContext()).newPage()
  for (const each of [page, beto]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(beto, 'Beto')
  await until(page, `Net.list().some(a=>a.s?.n=='Beto')`)
  await run(page, road)
  await getIn(page, 'El Unito')
  // With three seats taken, the car shows as full and the driver lets nobody else in.
  await besideCar(beto, page)
  await until(beto, `me.near?.t=='Subirse al auto de Ana'`)
  expect(await run(beto, `{const a=Net.list().find(a=>a.s.n=='Ana'),p=a.s.pa;a.s.pa=['x1','x2','x3'];const t=nearby().t;a.s.pa=p;t}`)).toBe('El auto de Ana va lleno')
  expect(await run(page, `{const o=me.pa;me.pa=[{id:'x1'},{id:'x2'},{id:'x3'}];Net.seat(Net.list()[0]);const n=me.pa.length;me.pa=o;n}`)).toBe(3)
  // Not in her band: Beto asks and Ana lets him in.
  await rideIn(beto, page)
  await expect(page.locator('#ask')).toContainText('Beto quiere subirse a tu auto')
  await page.locator('#ask [data-a=yes]').click()
  await until(beto, `!!me.ride`)
  // Ana dies at the wheel: she is out of the car, and so is Beto, on a free spot.
  const [ax, az] = await run<number[]>(page, `[me.x,me.z]`)
  await run(page, `{me.inv=0;P.hp=1;hurtMe(9999,{M:{n:'un tiro'}})}`)
  await until(page, `!me.drive`)
  await until(beto, `!me.ride`)
  expect(await run(beto, outFree(ax, az))).toEqual([true, true, true, true, true])
  // Ana comes back, drives again, Beto gets in again, and Ana's page closes: Beto is put out, never stuck.
  await until(page, `!me.dead`, 20_000)
  await run(page, `P.cp=[road.x,road.z,Math.PI/2]`)
  await getIn(page, 'El Unito')
  await rideIn(beto, page)
  await page.locator('#ask [data-a=yes]').click()
  await until(beto, `!!me.ride`)
  const [bx, bz] = await run<number[]>(page, `[me.x,me.z]`)
  await page.close()
  await until(beto, `!me.ride`)
  expect(await run(beto, outFree(bx, bz))).toEqual([true, true, true, true, true])
  await beto.context().close()
})

// The radio from the car. The network is stubbed: a stand-in for the official YouTube API that puts an iframe of the size it is given where the game asks.
const fakeYouTube = `window.YT={Player:function(id,o){const f=document.createElement('iframe');f.width=o.width;f.height=o.height;f.title='YouTube';document.getElementById(id).replaceWith(f);
  Object.assign(this,{loadVideoById(v){window.ytPlayed=[...(window.ytPlayed||[]),v.videoId]},setVolume(v){window.ytVol=v},stopVideo(){window.ytStopped=1},getPlayerState:()=>1,getDuration:()=>300,getCurrentTime:()=>0,seekTo(){}});setTimeout(()=>o.events.onReady(),0)}};onYouTubeIframeAPIReady()`
async function radioOn(page: Page) {
  await page.route('https://www.youtube.com/iframe_api', (route) => route.fulfill({ contentType: 'text/javascript', body: fakeYouTube }))
  await page.keyboard.press('r')
  await page.getByLabel('Link de YouTube').fill('https://www.youtube.com/watch?v=abcdefghijk')
  await page.getByRole('button', { name: 'Poner ahora' }).click()
  await page.keyboard.press('Escape')
  await until(page, `!ui.cur&&Radio.cur?.own&&ytPlayed.length==1`)
}
// The player is visible, at least 200 by 200, inside the screen and under none of the driving controls.
async function playerClear(page: Page) {
  const player = (await page.locator('#yt iframe').boundingBox())!
  expect(player.width).toBeGreaterThanOrEqual(200)
  expect(player.height).toBeGreaterThanOrEqual(200)
  const view = page.viewportSize()!
  expect([player.x >= 0, player.y >= 0, player.x + player.width <= view.width, player.y + player.height <= view.height]).toEqual([true, true, true, true])
  for (const control of ['#joy', '#act', '#bot', '#mn']) {
    const box = await page.locator(control).boundingBox()
    if (!box || !(await page.locator(control).isVisible())) continue
    const apart = box.x >= player.x + player.width || player.x >= box.x + box.width || box.y >= player.y + player.height || player.y >= box.y + box.height
    expect(apart, `${control} covers the player`).toBe(true)
  }
  // Nothing of the game is drawn on top of it, not even the name of a place on arrival.
  await run(page, `ui.banner('Centro','Niveles 1 a 6')`)
  expect(await run(page, `{const f=document.querySelector('#yt iframe'),r=f.getBoundingClientRect();[.05,.5,.95].every(a=>[.05,.5,.95].every(b=>document.elementFromPoint(r.x+r.width*a,r.y+r.height*b)==f))}`)).toBe(true)
}

test('a player turns the radio on in the car with R, the official player stays visible beside the driving controls, and the music goes on getting out and in', async ({ page, browser, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, road)
  await getIn(page, 'El Unito')
  await radioOn(page)
  await playerClear(page)
  // It drives on with the keys and the song plays on, louder with the volume the game already uses.
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(800)
  await page.keyboard.up('ArrowUp')
  expect(await run<number>(page, `me.x-road.x`)).toBeGreaterThan(1)
  await until(page, `me.drive.v==0`, 5_000)
  await getOut(page)
  await getIn(page, 'El Unito')
  expect(await run(page, `[ytPlayed.length,!!window.ytStopped,Radio.mine.c]`)).toEqual([1, false, 1])
  await playerClear(page)

  // On a phone, standing and sideways: the stick, the horn and the button to get out stay free and the player stays whole.
  for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
    const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true })
    const phone = await context.newPage()
    await open(phone, service, problems)
    await phone.route('https://www.youtube.com/iframe_api', (route) => route.fulfill({ contentType: 'text/javascript', body: fakeYouTube }))
    await create(phone, 'Beto')
    await run(phone, `${road};Radio.hear=0`)
    await placeAt(phone, `(()=>{const[x,z]=Cars.spot();return free(x,z+2)})()`)
    await phone.locator('#act').tap()
    await until(phone, `!!me.drive`)
    await phone.locator('#m-radio').tap()
    await phone.getByLabel('Link de YouTube').fill('https://www.youtube.com/watch?v=abcdefghijk')
    await phone.getByRole('button', { name: 'Poner ahora' }).tap()
    await phone.locator('[data-a=close]').tap()
    await until(phone, `!ui.cur&&Radio.cur?.own&&ytPlayed.length==1`)
    await playerClear(phone)
    await phone.locator('#sk [data-horn]').tap()
    await until(phone, `me.hn==1`)
    await expect(phone.locator('#act')).toHaveText('Bajarse del auto')
    await phone.locator('#act').tap()
    await until(phone, `!me.drive`)
    expect(await run(phone, `[ytPlayed.length,!!window.ytStopped]`)).toEqual([1, false])
    await context.close()
  }
})

// Whether the model of a car (body or its see-through glass) has a color among its vertices, and how high the body reaches.
const paints = (car: string, color: string) =>
  `(()=>{const k=new THREE.Color('${color}');let f=false;${car}.traverse(o=>{const a=o.geometry?.attributes.color?.array;if(a)for(let i=0;i<a.length;i+=3)if(Math.abs(a[i]-k.r)<1e-4&&Math.abs(a[i+1]-k.g)<1e-4&&Math.abs(a[i+2]-k.b)<1e-4)f=true});return f})()`
const box = (car: string) => `(()=>{const g=${car}.geometry;g.computeBoundingBox();return[+g.boundingBox.min.y.toFixed(2)||0,+g.boundingBox.max.y.toFixed(2)]})()`
const tune = (page: Page, name: string | RegExp) => page.locator('#wb').getByRole('button', { name, exact: true })

test('a player tunes their car at the lot, each option shows on the car or sounds near it, and it is kept after a reload', async ({ page, service, problems }) => {
  await open(page, service, problems)
  await create(page, 'Ana')
  await run(page, `{P.$=10000;P.lvl=20;P.cars=['unito'];P.car='unito'}`)
  await until(page, `Cars.km=='unito0,0,0,0,0'`)
  expect(await run(page, `[P.mods,${paints('Cars.m', '#c8322f')},${paints('Cars.m', '#1c2230')},${box('Cars.m')}]`)).toEqual([undefined, true, true, [0, 1.46]])
  await openLot(page)
  await expect(page.locator('#wb')).toContainText('Tuneo de El Unito')

  await page.getByRole('button', { name: 'Pintura 4' }).click()
  await until(page, `Cars.km=='unito4,0,0,0,0'`)
  expect(await run(page, `[P.$,${paints('Cars.m', '#ff5a8a')},${paints('Cars.m', '#c8322f')}]`)).toEqual([9400, true, false])

  await tune(page, 'Espejado').click()
  await until(page, `Cars.km=='unito4,3,0,0,0'`)
  expect(await run(page, `[P.$,${paints('Cars.m', '#9aa6bb')},${paints('Cars.m', '#1c2230')}]`)).toEqual([9100, true, false])

  const plain = await run<number>(page, `Cars.m.geometry.attributes.position.count`)
  await tune(page, 'Lunares').click()
  await until(page, `Cars.km=='unito4,3,2,0,0'`)
  expect(await run(page, `[P.$,Cars.m.geometry.attributes.position.count>${plain},${paints('Cars.m', '#17131c')}]`)).toEqual([8700, true, true])

  await tune(page, /^Suspensión baja/).click()
  await until(page, `Cars.km=='unito4,3,2,1,0'`)
  // The body is lower and the wheels still touch the ground.
  expect(await run(page, `[P.$,${box('Cars.m')}]`)).toEqual([7200, [0, 1.34]])

  await tune(page, /^Bajos que suenan fuerte/).click()
  await until(page, `Cars.km=='unito4,3,2,1,1'`)
  expect(await run(page, `[P.$,${paints('Cars.m', '#ff9a3c')}]`)).toEqual([5200, true])
  await page.keyboard.press('Escape')

  // The bass thumps only near the car, louder closer, never above the cap, and through the effects volume.
  await run(page, `{AU.th=[];const f=AU.thump.bind(AU);AU.thump=v=>{AU.th.push(v);f(v)}}`)
  await placeAt(page, `free(LOT.park[0]+3,LOT.park[1]-2)`)
  await until(page, `AU.th.length>=2`)
  const near = await run<number>(page, `Cars.bv`)
  expect(near).toBeGreaterThan(0.2)
  expect(await run(page, `AU.th.every(v=>v>0&&v<=BASS)`)).toBe(true)
  await placeAt(page, `free(LOT.park[0]+10,LOT.park[1]-2)`)
  expect(await run<number>(page, `Cars.bv`)).toBeLessThan(near)
  await placeAt(page, `free(LOT.x,LOT.z-30)`)
  await run(page, `AU.th=[]`)
  await page.waitForTimeout(1500)
  expect(await run(page, `[Cars.bv,AU.th.length]`)).toEqual([0, 0])
  // With the effects volume at zero in the options, the bass is silent.
  await page.locator('#m-opts').click()
  await page.getByLabel('Efectos').fill('0')
  expect(await run(page, `[AU.sfx,AU.sg.gain.value]`)).toEqual([0, 0])
  await page.getByLabel('Efectos').fill('0.7')
  await page.keyboard.press('Escape')

  // Taking an option off is free; it can be put back on by paying again.
  await openLot(page)
  await tune(page, /^Suspensión baja/).click()
  await until(page, `Cars.km=='unito4,3,2,0,1'`)
  expect(await run(page, `P.$`)).toBe(5200)
  await tune(page, /^Suspensión baja/).click()
  await until(page, `Cars.km=='unito4,3,2,1,1'`)
  expect(await run(page, `P.$`)).toBe(3700)

  await page.reload()
  await until(page, `document.querySelector('#menu button')`, 60_000)
  await page.getByRole('button', { name: 'Seguir con Ana' }).click()
  await until(page, `mode=='play'&&Cars.km=='unito4,3,2,1,1'`)
  expect(await run(page, `[P.mods,P.$,${paints('Cars.m', '#ff5a8a')}]`)).toEqual([{ unito: { c: 4, t: 3, s: 2, low: 1, spk: 1 } }, 3700, true])
})

test('another player sees the paint, tint, stickers and low suspension of a tuned car, parked where it was left and moving', async ({ page, browser, service, problems }) => {
  const context = await browser.newContext()
  const other = await context.newPage()
  for (const each of [page, other]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(other, 'Beto')
  await until(other, `Net.list().some(a=>a.s?.n=='Ana')`)
  expect(await run(other, `Cars.o.size`)).toBe(0)
  await placeAt(other, `free(LOT.park[0],LOT.park[1]-6)`)
  await run(page, `{P.cars=['dunita'];P.car='dunita';P.mods={dunita:{c:5,t:2,s:3,low:1,spk:1}}}`)
  const car = `[...Cars.o.values()][0]`
  await until(other, `${car}?.key=='dunita5,2,3,1,0'`)
  expect(await run(other, `[${car}.position.x,${car}.position.z,${paints(car, '#25d0b5')},${paints(car, '#3a1d5c')},${paints(car, '#ff9a3c')},${box(car)}[1]<1.5]`)).toEqual([-123, 77.2, true, true, false, true])
  // Changing the paint shows for the other player too.
  await run(page, `P.mods={dunita:{c:3}}`)
  await until(other, `${car}?.key=='dunita3,0,0,0,0'&&${paints(car, '#ffd23f')}`)
  // Ana drives her tuned El Unito: Beto sees the moving car with its paint and tint, and her at the wheel.
  await run(page, `${road};P.mods={unito:{c:4,t:1}}`)
  const [rx, rz] = await run<number[]>(page, `[road.x,road.z]`)
  await placeAt(other, `free(${rx}+8,${rz}+4)`)
  await getIn(page, 'El Unito')
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(600)
  await page.keyboard.up('ArrowUp')
  await until(other, `${car}?.key=='unito4,1,0,0,0'&&${paints(car, '#ff5a8a')}&&${paints(car, '#060609')}&&Net.list().find(a=>a.s.n=='Ana').a?.seated=='s'`)
  await context.close()
})

// Playing with friends. The invite link carries only the inviter's name; whoever opens it makes a character in one step and lands beside them, in their band.
test('a friend opens the invite link, makes a character in one step, lands beside the inviter in the band, or in the plaza when nobody waits, and level 1 enemies near the plaza come alone or in twos', async ({ page, browser, service, problems }) => {
  test.setTimeout(120_000)
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page, service, problems)
  await expect(page.locator('#menu').getByRole('button', { name: 'Invitar amigos' })).toBeVisible()
  await create(page, 'Ana')
  // In Gente and in Junta: it copies a link with her name and nothing else.
  await page.keyboard.press('g')
  await page.locator('#wb').getByRole('button', { name: 'Invitar amigos' }).click()
  await expect(page.locator('#wb').getByRole('button', { name: '¡Link copiado!' })).toBeVisible()
  const link = new URL(await page.evaluate(() => navigator.clipboard.readText()))
  expect([...link.searchParams]).toEqual([['con', 'Ana']])
  await page.keyboard.press('b')
  await expect(page.locator('#wt')).toHaveText('Junta')
  await expect(page.locator('#wb').getByRole('button', { name: 'Invitar amigos' })).toBeVisible()
  await page.keyboard.press('Escape')
  await placeAt(page, 'free(-60,40)')

  // Beto opens it: one step (nickname, class, at random, go), next to Ana and in her band.
  const beto = await (await browser.newContext()).newPage()
  await open(beto, service, problems, 'la-docta/' + link.search)
  await expect(beto.locator('#title p')).toHaveText('Ana te espera en La Docta')
  await beto.getByRole('button', { name: 'Sumarme' }).click()
  await beto.getByLabel('Apodo').fill('Beto')
  await beto.getByRole('button', { name: /^Pesado/ }).click()
  await beto.getByRole('button', { name: 'Al azar' }).click()
  await beto.getByRole('button', { name: '¡Vamos!' }).click()
  await expect(beto.locator('#nm')).toHaveText('Beto')
  const [ax, az] = await run<number[]>(page, '[me.x,me.z]')
  await until(beto, `Math.hypot(me.x-(${ax}),me.z-(${az}))<4`)
  await until(beto, `Net.mates().some(a=>a.s.n=='Ana')`)
  await until(page, `Net.mates().some(a=>a.s.n=='Beto')`)

  // Around the plaza, a new player meets level 1 enemies alone or in twos, 12 steps or more from any other group, and they call nobody.
  const plaza = await run<{ big: number; near: number; loose: number }>(beto, `(()=>{const G={};for(const m of mobs)if(m.calm)(G[m.calm]=G[m.calm]||[]).push(m);const g=groups.filter(o=>o[2]);
    return {big:Object.values(G).filter(l=>l.length>2).length,near:g.filter(a=>groups.some(b=>b!=a&&Math.hypot(a[0]-b[0],a[1]-b[1])<12)).length,loose:mobs.filter(m=>m.lv==1&&!m.calm&&Math.hypot(m.hx,m.hz)<GENTLE-5).length}})()`)
  expect(plaza).toEqual({ big: 0, near: 0, loose: 0 })
  // Standing beside the two of a pair for five seconds is not the end of a new player.
  await placeAt(beto, `(()=>{const m=mobs.filter(m=>m.calm&&m.st!='dead').sort((a,b)=>dist(a,me)-dist(b,me))[0];window.pair=m.calm;return free(m.x+1,m.z)})()`)
  await run(beto, `mobs.filter(m=>m.calm==pair).forEach(m=>{m.agg=1;m.hp=m.mhp*.4})`)
  await beto.waitForTimeout(5000)
  expect(await run(beto, `[P.hp>0,!me.dead,mobs.filter(m=>m.agg&&m.calm!=pair&&m.st!='dead').length]`)).toEqual([true, true, 0])

  // Caro opens a link of someone who is not online: she is told so and starts in Plaza San Martín.
  const caro = await (await browser.newContext()).newPage()
  await open(caro, service, problems, 'la-docta/?con=Zoe')
  await expect(caro.locator('#title p')).toHaveText('Zoe te espera en La Docta')
  await caro.getByRole('button', { name: 'Sumarme' }).click()
  await caro.getByLabel('Apodo').fill('Caro')
  await caro.getByRole('button', { name: '¡Vamos!' }).click()
  await expect(caro.locator('#lg')).toContainText('Tu amigo no está conectado ahora', { timeout: 20_000 })
  expect(await run(caro, `[zoneAt(me.x,me.z),Net.party]`)).toEqual(['plaza', ''])
  for (const each of [beto, caro]) await each.context().close()
})

// The race: three friends at level 1, each with a borrowed car. Driving is checked elsewhere, so here they are put on each corner in turn.
const lap = (page: Page) => run(page, `new Promise(r=>{const L=RCP(Race.R.k);let i=1;const f=()=>{if(i>5)return r();const[x,z]=L[i%5];me.x=x;me.z=z;i++;setTimeout(f,160)};f()})`)

test('a car race of friends from level 1 goes from countdown to podium with positions and lap times, cars bump, the borrowed car goes away, and a racer who leaves blocks nobody', async ({ page, browser, service, problems }) => {
  test.setTimeout(150_000)
  const [beto, caro] = await Promise.all([1, 2].map(async () => (await browser.newContext()).newPage()))
  for (const each of [page, beto, caro]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(beto, 'Beto', 'Skater')
  await create(caro, 'Caro')
  await until(page, `Net.list().filter(a=>a.s?.n).length==2`)
  const before = await run(page, `JSON.stringify([P.$,P.xp,P.lvl,P.it,P.inv.length,P.car||null,P.cp||null])`)

  // Ana sets it up from Junta; Beto and Caro are asked and join.
  await page.keyboard.press('b')
  await page.locator('#wb').getByRole('button', { name: /^La Vuelta del Cacho/ }).click()
  for (const each of [beto, caro]) {
    await expect(each.locator('#ask')).toContainText('Ana arma una carrera en La Vuelta del Cacho', { timeout: 15_000 })
    await each.locator('#ask [data-a=yes]').click()
  }
  await until(page, `Race.R.rl.length==3`)
  const rid = await run(page, `Race.R.id`)
  await until(beto, `(s=>s.rz?.[0]=='${rid}'&&s.rz[4].length==3&&s.ca===0)(Net.list().find(a=>a.s.n=='Ana').s)`)
  const from = service.sent.length, start = Date.now()
  await page.locator('#rh').getByRole('button', { name: '¡Largar!' }).click()

  // A countdown, still, then everybody in a borrowed car on the grid, seen by the others.
  for (const each of [page, beto, caro]) await until(each, `Race.R?.ph=='cd'&&me.drive?.rc&&!P.car`)
  const still = await run<number[]>(page, '[me.x,me.z]')
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(500)
  await page.keyboard.up('ArrowUp')
  expect(await run<number[]>(page, '[me.x,me.z]')).toEqual(still)
  for (const each of [page, beto, caro]) await until(each, `Race.R.ph=='go'&&!!Cars.m&&Cars.o.size==2`)

  // Bumping: Beto drives into Ana and bounces off.
  await run(beto, `(()=>{const a=Net.list().find(a=>a.s.n=='Ana');me.x=a.x+1;me.z=a.z})()`)
  await until(beto, `Race.R.bt>0&&Math.hypot(me.x-(${still[0]}),me.z-(${still[1]}))>2.4`)

  // Caro leaves without a word; the race goes on for the two others.
  await caro.context().close()
  await lap(page)
  await until(page, `$('#rh').textContent.includes('Puesto 1 de 2')&&$('#rh').textContent.includes('Vuelta 2 de 4')&&Race.R.lap.length==1`)
  await until(beto, `$('#rh').textContent.includes('Puesto 2 de 2')`)
  for (let i = 0; i < 3; i++) await lap(page)
  await until(page, `Race.R.fin>0`)
  for (let i = 0; i < 4; i++) await lap(beto)

  // Podium for both, with the order and times, a dance, and the borrowed car is gone.
  for (const each of [page, beto]) {
    await until(each, `Race.R?.ph=='pod'&&!me.drive&&!Cars.m&&me.a.pose=='dance'`)
    await expect(each.locator('#rh')).toContainText(/1º Ana \d:\d\d\.\d.*2º Beto \d:\d\d\.\d/)
  }
  const sent = service.sent.slice(from)
  const copies = sent.length + sent.filter((text) => text.includes('"broadcast"')).length
  expect(copies / ((Date.now() - start) / 1000)).toBeLessThan(100)
  await until(page, `!Race.R&&$('#rh').hidden`, 15_000)
  // Nothing is won or lost, and nothing of the race is in the save.
  await run(page, 'save()')
  expect(await run(page, `JSON.stringify([P.$,P.xp,P.lvl,P.it,P.inv.length,P.car||null,P.cp||null])`)).toBe(before)
  await beto.context().close()
})

test('two friends play tag and cops and robbers from Junta, then take a band photo that downloads to the device', async ({ page, browser, service, problems }) => {
  test.setTimeout(150_000)
  const beto = await (await browser.newContext({ acceptDownloads: true })).newPage()
  for (const each of [page, beto]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(beto, 'Beto')
  await until(page, `Net.list().filter(a=>a.s?.n).length==1`)
  const before = await run(page, `JSON.stringify([P.$,P.lvl,P.it,P.inv.length,P.car||null,P.cp||null])`)
  const join = async (name: RegExp, asked: string, ready = async () => {}) => {
    await page.keyboard.press('b')
    await page.locator('#wb .li').filter({ hasText: name }).getByRole('button', { name: 'Armar' }).click()
    await expect(beto.locator('#ask')).toContainText(asked, { timeout: 15_000 })
    await beto.locator('#ask [data-a=yes]').click()
    await until(page, `Juego.G.rl.length==2`)
    await ready()
    await page.locator('#rh').getByRole('button', { name: '¡Arrancar!' }).click()
  }

  // La mancha: one of the two glows and is 'it'; touching the other one ends it, and the last one free wins.
  await join(/^La mancha/, 'Ana arma La mancha')
  for (const each of [page, beto]) await until(each, `Juego.G?.ph=='go'&&Math.hypot(me.x,me.z)<JA.r&&!!Juego.mk`)
  const it = (await run<number>(page, 'Juego.G.a')) ? page : beto, free = it == page ? beto : page
  await expect(free.locator('#rh')).toContainText('Libres: 1 de 2')
  // Stands next to 'it' until tagged: the other one's position may still be gliding in.
  await until(free, `(()=>{const a=Net.list()[0];if(Juego.G.ph=='go'){me.x=a.x+.6;me.z=a.z}return Juego.G.ph=='end'})()`)
  await expect(free.locator('#rh')).toContainText(it == page ? 'Ganó Ana' : 'Ganó Beto')
  for (const each of [page, beto]) await until(each, `!Juego.G&&$('#rh').hidden&&!Juego.mk`, 15_000)

  // Poliladrón: Ana is the cop in a borrowed patrol car, Beto paints a wall in the zone; caught, the cop wins and the car goes away.
  await join(/^Poliladrón/, 'Ana arma Poliladrón')
  await until(page, `Juego.G?.cop&&me.drive?.rc==2&&!P.car`)
  await until(beto, `Juego.G?.ph=='go'&&!Juego.G.cop&&!me.drive&&Net.list()[0].s.cr`)
  await run(beto, `Juego.painted(W.walls.find(w=>Math.hypot(w.x-JA.x,w.z-JA.z)<JA.r))`)
  await expect(page.locator('#rh')).toContainText('Paredes: 1 de 3')
  await run(page, `(()=>{const a=Net.list()[0];me.x=a.x+2;me.z=a.z})()`)
  await until(beto, `Juego.G.a==1`)
  for (const each of [page, beto]) await until(each, `Juego.G?.ph=='end'&&!me.drive&&$('#rh').textContent.includes('Ganó la cana')`)
  for (const each of [page, beto]) await until(each, `!Juego.G`, 15_000)

  // Band photo: Beto picks a sticker, the countdown runs, and the picture with the date is saved on the device.
  await join(/^Foto de la banda/, 'Ana arma Foto de la banda', () => beto.locator('#rh').getByRole('button', { name: /^Calco/ }).click())
  const shot = await beto.waitForEvent('download')
  expect(shot.suggestedFilename()).toMatch(/^la-docta-banda-\d{4}-\d\d-\d\d\.png$/)
  expect(await run<number>(beto, `Juego.shot.length`)).toBeGreaterThan(1000)
  for (const each of [page, beto]) await until(each, `!Juego.G`)

  // Nothing is won or lost, and none of the games is in the save.
  await run(page, 'save()')
  expect(await run(page, `JSON.stringify([P.$,P.lvl,P.it,P.inv.length,P.car||null,P.cp||null])`)).toBe(before)
  await beto.context().close()
})

test('plaza holdout evens a level 1 and a level 20 player, gets harder each wave, keeps going when one leaves and keeps the band record', async ({ page, browser, service, problems }) => {
  test.setTimeout(120_000)
  const beto = await (await browser.newContext()).newPage()
  for (const each of [page, beto]) await open(each, service, problems)
  await create(page, 'Ana')
  await create(beto, 'Beto')
  await run(beto, `P.lvl=20;calc();P.hp=D.mhp`)
  await until(page, `Net.list()[0]?.s.lv==20`)
  const before = await run(page, `JSON.stringify([P.$,P.xp,P.lvl,P.it,P.inv.length])`)
  await page.keyboard.press('b')
  await page.locator('#wb .li').filter({ hasText: /^Aguante en la plaza/ }).getByRole('button', { name: 'Armar' }).click()
  await expect(beto.locator('#ask')).toContainText('Ana arma Aguante en la plaza', { timeout: 15_000 })
  await beto.locator('#ask [data-a=yes]').click()
  await until(page, `Juego.G.rl.length==2`)
  await page.locator('#rh').getByRole('button', { name: '¡Arrancar!' }).click()

  // Both in the same holdout at the same level, with the same strength.
  for (const each of [page, beto]) await until(each, `T?.rk=='aguante'&&T.lv==11&&$('#rh').textContent.includes('Oleada 1 de')`)
  expect(await run(page, `[D.mhp,Math.round(D.dmg)]`)).toEqual(await run(beto, `[D.mhp,Math.round(D.dmg)]`))
  const host = (await run<boolean>(page, 'T.host')) ? page : beto, other = host == page ? beto : page
  const clear = `mobs.filter(m=>m.rd&&m.st!='dead').forEach(m=>{m.hp=0;killMob(m)})`
  const size = async () => run<number>(host, `mobs.filter(m=>m.rd&&m.st!='dead').length`)
  await until(host, `mobs.some(m=>m.rd&&m.st!='dead')`)
  const first = await size()
  for (const n of [2, 3, 4]) {
    await run(host, clear)
    await until(host, `$('#rh').textContent.includes('Oleada ${n} de')&&mobs.some(m=>m.rd&&m.st!='dead')`)
  }
  expect(await size()).toBeGreaterThan(first)
  await until(other, `Juego.G.wv==4`)

  // The host leaves; the other one takes over and the waves go on from there.
  await host.context().close()
  await until(other, `T.host&&mobs.some(m=>m.rd&&m.st!='dead')`)
  await run(other, clear)
  await until(other, `$('#rh').textContent.includes('Oleada 5 de')`)
  await other.locator('#rh').getByRole('button', { name: 'Salir' }).click()
  await until(other, `!T&&!Juego.G&&JSON.parse(localStorage.getItem('docta.aguante')).w==5&&P.lvl==(${other == beto ? 20 : 1})`)
  await other.keyboard.press('b')
  await expect(other.locator('#wb')).toContainText('Récord de aguante: oleada 5')
  if (other == page) expect(await run(page, `JSON.stringify([P.$,P.xp,P.lvl,P.it,P.inv.length])`)).toBe(before)
  else await beto.context().close()
})
