import { expect, test as base, type Locator, type Page } from '@playwright/test'
import type { AreaId } from '../src/data/talents.ts'
import { areas as rooms } from '../src/engine/areas.ts'
import { isFree } from '../src/engine/route.ts'
import { createStandIn, type StandIn } from '../src/live/standIn.ts'
import { expectOnlyIds, visitTogether } from './together.ts'
import { earnLastStamp, earnStamp, finishMiniGame, missMiniGame, startMiniGame, type Input } from './miniGames.ts'
import { areas, closeMission, countdownOf, createAvatar, enterAs, enterWithName, expectArea, goTo, offUrl, openMap, sharedButton, sizes, takeoffOf, today, type Mode } from './visits.ts'

// Every test also fails on an error in the console, which includes files that do not load, and on an uncaught one.
// The pages of a test meet in a stand-in: none reaches the real service, not even on the published site.
// Those tagged @solo are the game of one person, and they also run in each way the service can fail (playwright.config.ts).
const test = base.extend<{ mode: Mode; errors: string[]; service: StandIn; secondPage: Page }>({
  mode: ['working', { option: true }],
  service: async ({}, use) => use(createStandIn()),
  errors: [
    async ({ page, service, mode }, use) => {
      const errors: string[] = []
      if (mode === 'full') service.mode = 'full'
      // The connection is cut as soon as the game tells of a walk.
      const answer = (text: string) => void (mode === 'cut' && text.includes('"event":"walk"') && service.cut())
      await prepare(page, service, errors, mode, answer)
      if (mode !== 'working') await page.addInitScript(reportLiveSigns, mode === 'cut')
      await use(errors)
      expect(errors).toEqual([])
      if (mode === 'off') expect(service.attempts).toEqual([])
      expectOnlyIds(service.sent)
    },
    { auto: true },
  ],
  // Another visitor, with their own browser data.
  secondPage: async ({ browser, service, errors }, use) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await prepare(page, service, errors)
    await use(page)
    await context.close()
  },
})

async function prepare(page: Page, service: StandIn, errors: string[], mode: Mode = 'working', onSent = (_text: string) => {}) {
  await page.clock.setFixedTime(today)
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  page.on('pageerror', (error) => errors.push(error.message))
  // Beyond the connection, the game only reads its own files.
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && (request.method() !== 'GET' || url.origin !== new URL(page.url()).origin) && page.url() !== 'about:blank') errors.push(`${request.method()} ${url}`)
  })
  await page.routeWebSocket(/supabase/, (socket) => {
    if (mode === 'blocked') return void socket.close()
    const connection = service.connect(
      (text) => (mode === 'late' ? setTimeout(() => page.isClosed() || socket.send(text), 30_000) : socket.send(text)),
      () => socket.close(),
    )
    socket.onMessage((message) => {
      connection.receive(String(message))
      onSent(String(message))
    })
    socket.onClose(() => {
      connection.close()
      socket.close()
    })
    page.on('close', connection.close)
  })
}

// In the page: nothing of the live part may show without a service, and with one that comes and goes, no empty counter.
function reportLiveSigns(comesAndGoes: boolean) {
  const signs = comesAndGoes ? /(?<![1-9]\d*) online/ : /online|Taller takeoff/
  new MutationObserver(() => {
    const [sign] = signs.exec(document.body?.textContent ?? '') ?? []
    if (sign) console.error(`On the screen: ${sign}`)
  }).observe(document, { subtree: true, childList: true, characterData: true })
}

// Leaves the final card of the mission.
async function backToTheGame(page: Page) {
  await page.getByRole('button', { name: 'Skip' }).or(page.getByRole('button', { name: 'Back to the game' })).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}

// The talent walks to the door, so it takes longer than the map.
async function goThroughDoor(page: Page, area: string, input: Input) {
  const sign = page.getByRole('button', { name: `Go to ${area}` })
  if (input === 'keyboard') {
    await sign.focus()
    await page.keyboard.press('Enter')
  } else await sign[input]()
  await expectArea(page, area)
}

// Whole inside the world, and off the crew member, the player, the hint and the map button.
async function expectClearSigns(page: Page) {
  const signs = page.getByRole('button', { name: /^Go to / })
  await expect(signs.first()).toBeVisible()
  const boxOf = (element: Locator) => element.evaluate((node) => node.getBoundingClientRect().toJSON() as DOMRect)
  const world = await boxOf(page.getByRole('application').locator('..'))
  // Its text, which is shorter than its place.
  const text = await page.locator('[class*=hint]').evaluate((node) => {
    const range = document.createRange()
    range.selectNodeContents(node)
    return range.getBoundingClientRect().toJSON() as DOMRect
  })
  const map = await boxOf(page.getByRole('button', { name: 'Airport map' }))
  const others = [await boxOf(page.getByRole('button', { name: 'Talk to' })), await boxOf(page.locator('[class*=playerName]'))]
  for (const box of others) {
    for (const over of [text, map]) expect(box.right <= over.left || box.left >= over.right || box.bottom <= over.top || box.top >= over.bottom).toBe(true)
  }
  for (const sign of await signs.all()) {
    const { left, right, top, bottom } = await boxOf(sign)
    expect(Math.min(left - world.left, top - world.top, world.right - right, world.bottom - bottom)).toBeGreaterThanOrEqual(0)
    for (const box of [...others, text, map]) expect(right <= box.left || left >= box.right || bottom <= box.top || top >= box.bottom).toBe(true)
  }
}

// Clicks where the crew member is, so it fails when they are out of view.
async function openCrewCard(page: Page) {
  await page.getByRole('button', { name: 'Talk to' }).click()
  const card = page.getByRole('dialog')
  await expect(card).toContainText('What we do for you')
  return card
}

// Nothing is drawn over what is in view of it, at its center and near its corners.
async function isWhole(element: Locator) {
  return element.evaluate((node) => {
    // Names and bubbles let the clicks through, and the crew button has nothing drawn but its icon. Here what counts is what is seen.
    const seen = document.createElement('style')
    seen.textContent = '[class*=personName], [class*=playerName], [class*=bubble], [class*=crewStatus] { pointer-events: auto !important } [class*=crew] { pointer-events: none }'
    document.head.append(seen)
    const { left, right, top, bottom } = node.getBoundingClientRect()
    const place = document.querySelector('canvas')!.parentElement!.getBoundingClientRect()
    const points = [[(left + right) / 2, (top + bottom) / 2], ...[left + 2, right - 2].flatMap((x) => [top + 2, bottom - 2].map((y) => [x, y]))]
    const whole = points.filter(([x, y]) => x > place.left && x < place.right && y > place.top && y < place.bottom).every(([x, y]) => node.contains(document.elementFromPoint(x, y)))
    seen.remove()
    return whole
  })
}

async function expectNoSidewaysScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
}

test('a talent makes an avatar, visits the six areas, meets each crew and previews takeoff', { tag: '@solo' }, async ({ page }) => {
  await enterAs(page, 'Martina López')
  await closeMission(page)

  for (const area of areas) {
    await goTo(page, area)
    await expectNoSidewaysScroll(page)
    if (area === 'Galley') {
      await earnLastStamp(page, area)
      await backToTheGame(page)
    } else if (area !== 'Cockpit') await earnStamp(page, area)
    const card = await openCrewCard(page)
    await card.getByRole('button', { name: 'Close' }).click()
    await expect(card).toBeHidden()
  }

  await page.getByRole('button', { name: 'Preview takeoff' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome aboard, Martina López!' })).toBeVisible({ timeout: 30_000 })
  await page.getByRole('button', { name: 'Back to the game' }).click({ timeout: 30_000 })
  // A preview does not change the flight.
  await expect(page.getByRole('button', { name: 'Boarding pass' })).toContainText('5 of 5 steps done Ready for takeoff')
})

test('a talent collects the five stamps, takes off and gets the stamped pass', { tag: '@solo' }, async ({ page }) => {
  await enterAs(page, 'Martina López')
  await closeMission(page)
  // The keyboard walks right away.
  await expect(page.getByRole('application')).toBeFocused()
  const pass = page.getByRole('button', { name: 'Boarding pass' })
  await expect(pass).toContainText('0 of 5 stamps 0 of 5 steps done Boarding')

  await goTo(page, 'Cockpit')
  const captain = await openCrewCard(page)
  await expect(captain).toContainText(`you still need the stamps of: ${areas.slice(0, 5).join(', ')}.`)
  await expect(captain.getByRole('button', { name: 'Take off' })).toHaveCount(0)
  await captain.getByRole('button', { name: 'Close' }).click()

  for (const [i, area] of areas.slice(0, 5).entries()) {
    await goTo(page, area)
    await startMiniGame(page)
    await finishMiniGame(page, area)
    const celebration = page.getByRole('dialog', { name: 'stamps your pass!' })
    await expect(celebration.getByRole('status')).toHaveText(`Stamp collected! ${i + 1} of 5 stamps`)
    await celebration.getByRole('button', { name: 'Continue' }).click()
    if (i === 4) {
      await page.getByRole('button', { name: 'Skip' }).click()
      await expect(page.getByRole('heading', { name: 'Welcome to Taller, Martina López!' })).toBeVisible()
      await backToTheGame(page)
    }
    await expect(pass).toContainText(`${i + 1} of 5 stamps`)
  }
  // Talking again changes nothing.
  const again = await openCrewCard(page)
  await expect(again).toContainText('Stamped. 5 of 5 stamps')
  await expect(again.getByRole('status')).toHaveCount(0)
  await again.getByRole('button', { name: 'Close' }).click()

  await page.reload()
  await expect(pass).toContainText('5 of 5 stamps')
  await goTo(page, 'Cockpit')
  const ready = await openCrewCard(page)
  // Five days before the start date: the countdown does not hold the takeoff.
  await expect(ready).toContainText('Countdown to your first day5 days')
  const takeOff = ready.getByRole('button', { name: 'Take off' })
  await expect(takeOff).toBeInViewport({ ratio: 1 })
  await takeOff.click()
  await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Welcome to Taller, Martina López!' })).toBeInViewport({ ratio: 1, timeout: 30_000 })
  const stamped = page.getByRole('region', { name: 'Stamped boarding pass' })
  await expect(stamped).toBeInViewport({ ratio: 1 })
  await expect(stamped).toContainText('Martina López')
  await expect(stamped.getByText('Stamped')).toHaveCount(5)
  await page.getByRole('button', { name: 'Back to the game' }).click({ timeout: 30_000 })
  await expect(pass).toContainText('5 of 5 steps done Ready for takeoff')
})

test('the whole flight: five mini-games, one of them twice, the takeoff with its time, and another try at the best time', { tag: '@solo' }, async ({ page, hasTouch }) => {
  const input = hasTouch ? 'tap' : 'click'
  // The time before entering the airport does not count.
  await page.clock.setFixedTime(new Date(today.getTime() - 60_000))
  await page.goto('')
  await page.getByRole('button', { name: 'Start your flight' }).click()
  const field = page.getByRole('textbox', { name: 'First name' })
  await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled()
  await field.fill('   ')
  await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled()
  await field.press('Enter')
  await field.fill('')
  await field.pressSequentially('A name of more than twenty')
  await expect(field).toHaveValue('A name of more than ')
  await field.fill('  Ana ')
  await field.press('Enter')
  await createAvatar(page, 'Ana')
  await page.clock.setFixedTime(today)
  await page.getByRole('button', { name: 'Enter the airport' }).click()
  await closeMission(page)
  await expect(page.locator('[class*=playerName]')).toHaveText('Ana')
  await expect(page.locator('[class*=playerName]')).toBeInViewport({ ratio: 1 })
  const pass = page.getByRole('button', { name: 'Boarding pass' })
  await expect(pass).toContainText('Boarding pass Ana')
  // The play area is whole on the screen, also with the result of a miss.
  const expectNoScroll = async () =>
    expect(await page.locator('[class*=dialogContent]').evaluate((content) => content.scrollHeight - content.clientHeight)).toBe(0)

  for (const [i, area] of areas.slice(0, 5).entries()) {
    if (i > 0) await goTo(page, area)
    await startMiniGame(page, input)
    await expectNoScroll()
    await missMiniGame(page, area, input, expectNoScroll)
    // Nothing is lost, and nothing is won.
    await expect(page.getByRole('button', { name: 'Boarding pass', includeHidden: true })).toContainText(`${i} of 5 stamps`)
    await finishMiniGame(page, area, input)
    await expect(page.getByRole('dialog', { name: 'stamps your pass!' }).getByRole('status')).toHaveText(`Stamp collected! ${i + 1} of 5 stamps`)
    await expectNoScroll()
    await expect(page.getByRole('region', { name: 'Boarding pass' }).getByText('Stamped')).toHaveCount(i + 1)
    if (i === 4) await page.clock.setFixedTime(new Date(today.getTime() + 107_000))
    await page.getByRole('button', { name: 'Continue' }).click()
  }

  await expect(page.getByRole('heading', { name: 'Welcome to Taller, Ana!' })).toBeVisible({ timeout: 30_000 })
  const stamped = page.getByRole('region', { name: 'Stamped boarding pass' })
  await expect(stamped).toContainText('Boarded in 1:47 Best time 1:47')
  await expect(stamped).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(pass).toContainText('0 of 5 stamps 0 of 5 steps done Boarding')
  await expect(page.getByRole('application', { name: 'Check-in counter' })).toBeVisible()
  await expect(page.locator('[class*=cover]')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toHaveCount(0)

  // Slower this time.
  for (const area of areas.slice(0, 4)) {
    if (area !== areas[0]) await goTo(page, area)
    await earnStamp(page, area)
  }
  await page.reload()
  await goTo(page, 'Galley')
  await page.clock.setFixedTime(new Date(today.getTime() + (107 + 130) * 1000))
  await earnLastStamp(page, 'Galley')
  await expect(stamped).toContainText('Boarded in 2:10 Best time 1:47')
  await backToTheGame(page)

  await page.goto('#/staff')
  await page.getByRole('button', { name: 'Reset demo data' }).click()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  expect(await page.evaluate(() => localStorage.getItem('taller-airlines-best-time'))).toBeNull()
})

test('from check-in to the final card through the doors and with the map, following the hint', { tag: '@solo' }, async ({ page, hasTouch }) => {
  const input = hasTouch ? 'tap' : 'click'
  const hint = page.locator('[class*=hint]')
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await expect(hint).toHaveText('Talk to Sofi Giménez and win their game.')
  await goThroughDoor(page, 'Security checkpoint', input)
  await expect(hint).toHaveText('Next: Check-in. Walk through the glowing door.')
  await goThroughDoor(page, 'Check-in counter', input)

  await earnStamp(page, 'Check-in counter')
  await expect(hint).toHaveText('Next: Security. Walk through the glowing door.')
  await goThroughDoor(page, 'Security checkpoint', input)
  await earnStamp(page, 'Security checkpoint')
  await expect(hint).toHaveText('Next: Gate. Walk through the glowing door.')
  await goThroughDoor(page, 'Boarding gate', input)
  // From this door the crew member is out of view on a phone: some steps into the room find them.
  if (hasTouch) await page.getByRole('application').tap({ position: { x: 275, y: 280 } })
  await earnStamp(page, 'Boarding gate')
  await expect(hint).toHaveText('Next: Cargo. Walk through the glowing door.')
  await goThroughDoor(page, 'Galley', input)
  await goThroughDoor(page, 'Cargo hold', input)
  await earnStamp(page, 'Cargo hold')
  await expect(hint).toHaveText('Next: Galley. Walk through the glowing door.')

  const map = page.getByRole('dialog', { name: 'Airport map' })
  await expect(map).toHaveCount(0)
  await page.getByRole('button', { name: 'Airport map' })[input]()
  await expect(map.getByRole('listitem')).toHaveCount(6)
  for (const area of await map.getByRole('listitem').getByRole('button').all()) await expect(area).toBeInViewport({ ratio: 1 })
  expect(await map.locator('[class*=dialogContent]').evaluate((content) => content.scrollHeight - content.clientHeight)).toBe(0)
  await expectNoSidewaysScroll(page)
  await expect(map.locator('[aria-current=location]')).toContainText('Cargo hold')
  await expect(map.getByText('Stamped', { exact: true })).toHaveCount(4)
  await expect(map.getByRole('button', { name: 'Cockpit' })).toContainText('Takeoff locked')
  await map.getByRole('button', { name: 'Galley' })[input]()
  await expect(map).toHaveCount(0)
  await expectArea(page, 'Galley')

  await earnLastStamp(page, 'Galley')
  await expect(page.getByRole('region', { name: 'Stamped boarding pass' })).toBeInViewport({ ratio: 1 })
  await backToTheGame(page)
  await expect(hint).toHaveText('Next: Cockpit. Walk through the glowing door and take off.')
  await goThroughDoor(page, 'Cockpit', input)
  await expect(hint).toHaveText('Ready for takeoff! Talk to Captain Fede Luna and take off.')
})

for (const input of ['pointer', 'keyboard'] as const) {
  test(`every door of every room has a clear sign that goes through it, with the ${input}`, { tag: '@solo' }, async ({ page, hasTouch }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await enterAs(page, 'Martina López')
    await closeMission(page)
    const [checkIn, security, gate, cargo, galley, cockpit] = areas
    await expectClearSigns(page)
    for (const area of [security, gate, galley, cargo, galley, cockpit, galley, gate, security, checkIn]) {
      await goThroughDoor(page, area, input === 'keyboard' ? input : hasTouch ? 'tap' : 'click')
      await expectClearSigns(page)
    }
    // The signs glow without moving.
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  })
}

test('the map opens, closes and travels with the keyboard alone', { tag: '@solo' }, async ({ page }) => {
  await enterAs(page, 'Martina López')
  await closeMission(page)
  const opener = page.getByRole('button', { name: 'Airport map' })
  const map = page.getByRole('dialog', { name: 'Airport map' })
  await opener.focus()
  await page.keyboard.press('Enter')
  await expect(map).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(map).toHaveCount(0)
  await expect(opener).toBeFocused()
  await page.keyboard.press('Enter')
  const galley = map.getByRole('button', { name: 'Galley' })
  for (let i = 0; !(await galley.evaluate((element) => element === document.activeElement)); i++) {
    expect(i).toBeLessThan(10)
    await page.keyboard.press('Tab')
  }
  await page.keyboard.press('Enter')
  await expect(map).toHaveCount(0)
  await expectArea(page, 'Galley')
})

test('the five mini-games are lost and won with the keyboard alone', { tag: '@solo' }, async ({ page }) => {
  await enterAs(page, 'Martina López')
  await closeMission(page)
  for (const area of areas.slice(0, 5)) {
    await goTo(page, area)
    await startMiniGame(page, 'keyboard')
    await missMiniGame(page, area, 'keyboard')
    await finishMiniGame(page, area, 'keyboard')
    await expect(page.getByRole('dialog').getByRole('status')).toContainText('Stamp collected!')
    await page.keyboard.press('Escape')
    if (area === 'Galley') {
      // The first goes to the final card, and the second closes it.
      await page.keyboard.press('Escape')
      await expect(page.getByRole('heading', { name: 'Welcome to Taller' })).toBeVisible()
      await page.keyboard.press('Escape')
    }
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
})

test('the documents are dragged to their slots, and the laptop box is caught where it is touched', { tag: '@solo' }, async ({ page }) => {
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await startMiniGame(page)
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Sign the contract' }).click()
  for (const [document, slot] of [['ID card', 'Identity'], ['Diploma', 'Studies'], ['Bank form', 'Payments']]) {
    await page.clock.runFor(100)
    await dialog.getByRole('button', { name: document, exact: true }).dragTo(dialog.getByRole('button', { name: `${slot} slot` }))
  }
  await page.clock.resume()
  await expect(dialog.getByRole('status')).toHaveText('Stamp collected! 1 of 5 stamps')
  await page.getByRole('button', { name: 'Continue' }).click()

  await goTo(page, 'Cargo hold')
  await startMiniGame(page)
  // The box is still on its way to the hook.
  await page.clock.runFor(3800)
  const box = (await dialog.locator('[class*=belt]').boundingBox())!
  await page.mouse.click(box.x + box.width / 4, box.y + box.height / 2)
  await expect(dialog.getByRole('status')).toHaveText('Got it! Load it into its container.')
})

test('a stamp is a step done, a visit from the entry starts from zero, and a reset brings back the demo', { tag: '@solo' }, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await startMiniGame(page)
  await finishMiniGame(page, 'Check-in counter')
  const celebration = page.getByRole('dialog')
  // Neither the stamp, the shake nor the confetti move, and only the status says it.
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  await expect(celebration.getByRole('status')).toHaveText('Stamp collected! 1 of 5 stamps')
  await expect(celebration.getByText('Stamp collected!')).toHaveCount(1)
  await celebration.getByRole('button', { name: 'Continue' }).click()
  // Only entering from the entry shows the mission.
  await page.reload()
  await expect(page.getByRole('application')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const pass = page.getByRole('button', { name: 'Boarding pass' })
  await expect(pass).toContainText('1 of 5 stamps 1 of 5 steps done')

  // The staff view reads and changes the same steps.
  await page.goto('#/staff')
  await expect(page.getByLabel('Check-in, Martina López')).toHaveValue('done')
  await expect(page.getByLabel('Gate, Martina López')).toHaveValue('pending')
  await page.getByLabel('Gate, Martina López').selectOption('Done')
  await page.getByRole('link', { name: 'Open the game as Martina López' }).click()
  await expect(pass).toContainText('2 of 5 stamps 2 of 5 steps done')

  await page.getByRole('button', { name: 'Switch profile or role' }).click()
  await page.getByRole('button', { name: 'Continue to the game' }).click()
  await closeMission(page)
  await expect(pass).toContainText('0 of 5 stamps 0 of 5 steps done')

  await page.goto('#/staff')
  await page.getByRole('link', { name: 'Open the game as Facundo Díaz' }).click()
  await expect(pass).toContainText('5 of 5 stamps 5 of 5 steps done')
  await page.goto('#/staff')
  await page.getByRole('button', { name: 'Reset demo data' }).click()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await page.getByRole('link', { name: 'Open the game as Martina López' }).click()
  await expect(pass).toContainText('1 of 5 stamps 1 of 5 steps done')
})

test('staff changes a step, the talent finds it and gets the laptop delivered, and the tracking stays, also after a reload', { tag: '@solo' }, async ({ page }) => {
  await page.goto('')
  await page.getByRole('link', { name: 'Staff demo' }).click()
  await page.getByLabel('Security, Agustina Romero').selectOption('Done')
  await page.getByLabel('Laptop, Agustina Romero').selectOption('In transit')
  await page.getByLabel('Courier, Agustina Romero').fill('Nimbus Parcel')
  await page.getByLabel('Tracking number, Agustina Romero').fill('NMB-777001')
  await expectNoSidewaysScroll(page)
  await page.getByRole('link', { name: 'Open the game as Agustina Romero' }).click()

  async function expectChanges() {
    await page.getByRole('button', { name: 'Boarding pass' }).click()
    const pass = page.getByRole('dialog')
    await expect(pass).toContainText('Agustina Romero')
    await expect(pass.getByRole('listitem').filter({ hasText: 'Security' })).toHaveText('SecurityDone')
    await pass.getByRole('button', { name: 'Close' }).click()

    const card = await openCrewCard(page)
    // The stamp of the cargo hold delivers it.
    await expect(card.locator('[aria-current=step]')).toHaveText('Delivered')
    await card.getByRole('button', { name: 'Close' }).click()
  }

  await goTo(page, 'Cargo hold')
  await earnStamp(page, 'Cargo hold')
  await expectChanges()
  await page.reload()
  await expect(page.getByRole('application', { name: 'Cargo hold' })).toBeVisible()
  await expectChanges()

  await page.goto('#/staff')
  await expect(page.getByLabel('Laptop, Agustina Romero')).toHaveValue('delivered')
  await expect(page.getByLabel('Courier, Agustina Romero')).toHaveValue('Nimbus Parcel')
  await expect(page.getByLabel('Tracking number, Agustina Romero')).toHaveValue('NMB-777001')
})

test('on the start date, a talent with every step done takes off without asking', { tag: '@solo' }, async ({ page }) => {
  // From the entry the steps would start from zero.
  await page.goto('#/staff')
  await page.getByRole('link', { name: 'Open the game as Tomás Herrera' }).click()
  await expect(page.getByRole('dialog', { name: 'Takeoff' })).toBeVisible()
  await page.getByRole('button', { name: 'Back to the game' }).click({ timeout: 30_000 })
  await expect(page.getByRole('button', { name: 'Boarding pass' })).toContainText('Departed')
})

for (const name of ['Tomás Herrera', 'Camila Sosa']) {
  test(`on the start date, the fifth stamp of ${name} ends on the final card, and no other takeoff comes after it`, { tag: '@solo' }, async ({ page }) => {
    await enterAs(page, name)
    await closeMission(page)
    for (const area of areas.slice(0, 4)) {
      await goTo(page, area)
      await earnStamp(page, area)
    }
    await goTo(page, 'Galley')
    await startMiniGame(page)
    await finishMiniGame(page, 'Galley')
    await expect(page.getByRole('dialog').getByRole('status')).toHaveText('Stamp collected! 5 of 5 stamps')
    // Longer than the game takes to notice a cleared flight.
    await page.waitForTimeout(1500)
    await expect(page.getByRole('dialog', { name: 'Takeoff' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByRole('button', { name: 'Skip' }).click()
    await expect(page.getByRole('heading', { name: `Welcome to Taller, ${name}!` })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Stamped boarding pass' })).toContainText(/Boarded in \d+:\d\d Best time/)
    await backToTheGame(page)
    await page.waitForTimeout(1500)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.reload()
    await expect(page.getByRole('button', { name: 'Boarding pass' })).toContainText('Departed')
    await page.waitForTimeout(1500)
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
}

test('on the start date, a talent with steps missing holds for clearance', { tag: '@solo' }, async ({ page }) => {
  await enterAs(page, 'Camila Sosa')
  await closeMission(page)
  await expect(page.getByRole('button', { name: 'Boarding pass' })).toContainText('Holding for clearance')
  await goTo(page, 'Cockpit')
  await expect(await openCrewCard(page)).toContainText('we cannot take off until these steps are done')
})

test('when the start date arrives with the game open, the pass and the card change by themselves', { tag: '@solo' }, async ({ page }) => {
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await goTo(page, 'Cockpit')
  const card = await openCrewCard(page)
  const pass = page.getByRole('button', { name: 'Boarding pass', includeHidden: true })
  const yourFlight = card.locator('section', { hasText: 'Your flight' })
  await expect(pass).toContainText('Boarding')
  await expect(yourFlight).toContainText('Boarding')

  await page.clock.setFixedTime(new Date('2027-03-15T00:00:01-03:00'))
  await expect(pass).toContainText('Holding for clearance')
  await expect(yourFlight).toContainText('Holding for clearance')
})

test('the first visit downloads less than 2 MB', { tag: '@solo' }, async ({ page }) => {
  // Before compression, so what travels is less.
  const sizes: Promise<number>[] = []
  page.on('response', (response) => sizes.push(response.body().then((body) => body.length)))
  await page.goto('', { waitUntil: 'networkidle' })
  const total = (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0)
  expect(total).toBeGreaterThan(0)
  expect(total).toBeLessThan(2_000_000)
})

// How long a visitor may wait to see another come or go.
const soon = { timeout: 3000 }

test('two visitors, one at each size, meet, walk, talk, change area and take off together, until one leaves', async ({ page, secondPage, isMobile }) => {
  await secondPage.setViewportSize(isMobile ? sizes.desktop.viewport : sizes.phone.viewport)
  await visitTogether(page, secondPage)
})

test('two visitors see how many are online and where, until one leaves', async ({ page, secondPage, service }) => {
  const counter = page.getByText(/^\d+ online$/)
  const secondCounter = secondPage.getByText(/^\d+ online$/)
  const peopleIn = (area: string, people: number) => page.getByRole('button', { name: new RegExp(`${area} .*${people} online$`) })

  await enterAs(page, 'Martina López')

  await closeMission(page)
  await expect(counter).toHaveText('1 online')
  await enterAs(secondPage, 'Camila Sosa')
  await closeMission(secondPage)
  await expect(secondPage.getByRole('application')).toBeVisible()
  await expect(counter).toHaveText('2 online', soon)
  await expect(secondCounter).toHaveText('2 online', soon)
  await expect(counter).toBeInViewport({ ratio: 1 })
  await expectNoSidewaysScroll(page)

  const map = await openMap(page)
  await expect(peopleIn('Check-in counter', 2)).toHaveCount(1)
  await goTo(secondPage, 'Galley')
  await expect(peopleIn('Check-in counter', 1)).toHaveCount(1)
  await expect(peopleIn('Galley', 1)).toHaveCount(1)
  await map.getByRole('button', { name: 'Close' }).click()

  // What they type stays with them.
  await secondPage.getByLabel('Message').fill('Nobody else reads this')
  await secondPage.getByRole('button', { name: 'Send' }).click()
  await secondPage.getByRole('button', { name: 'Switch profile or role' }).click()
  await expect(counter).toHaveText('1 online', soon)
  await secondPage.goBack()
  await expect(counter).toHaveText('2 online', soon)
  await secondPage.close()
  await expect(counter).toHaveText('1 online', soon)
  expect(service.sent.length).toBeGreaterThan(0)
  expect(service.sent.join()).not.toMatch(/Nobody|Martina|Camila/)
})

test('a visitor sees another enter, walk in the room, change area and leave', async ({ page, secondPage, service }) => {
  const other = page.getByText('Camila', { exact: true })
  const center = async () => {
    const { x, y, width } = (await other.boundingBox())!
    return { x: x + width / 2, y }
  }
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await enterAs(secondPage, 'Camila Sosa')
  await closeMission(secondPage)
  await expect(other).toBeVisible(soon)
  await expect(secondPage.getByText('Martina', { exact: true })).toBeVisible(soon)
  // Nobody sees themselves as another visitor: over their own avatar is the full name.
  await expect(page.getByText('Martina', { exact: true })).toHaveCount(0)

  // Down and to the left on the screen, held for more than one tile.
  const before = await center()
  await secondPage.getByRole('application').focus()
  await secondPage.keyboard.down('ArrowDown')
  await expect.poll(async () => (await center()).x, { timeout: 1000 }).toBeLessThan(before.x)
  for (let i = 0; i < 20; i++) {
    await secondPage.waitForTimeout(50)
    await secondPage.keyboard.down('ArrowDown')
  }
  await secondPage.keyboard.up('ArrowDown')
  await expect.poll(async () => (await center()).y, soon).toBeGreaterThan(before.y + 40)
  const walks = service.sent.filter((text) => text.includes('"event":"walk"'))
  expect(walks.length).toBeLessThanOrEqual(3)

  await goTo(secondPage, 'Galley')
  await expect(other).toHaveCount(0, soon)
  await goTo(page, 'Galley')
  await expect(other).toBeVisible(soon)
  await secondPage.close()
  await expect(other).toHaveCount(0, soon)
})

test('a typed name is seen by the others as a visitor and never leaves the device', async ({ page, secondPage, service }) => {
  // As wide as a name gets, and the crew still has to be within reach on a phone.
  await enterWithName(page, 'ZULEMA MARIA LOURDES')
  await closeMission(page)
  await enterAs(secondPage, 'Camila Sosa')
  await closeMission(secondPage)
  await expect(page.getByText(/^\d+ online$/)).toHaveText('2 online', soon)
  await goTo(page, 'Galley')
  const map = await openMap(secondPage)
  await expect(map.getByRole('button', { name: /^Galley .*1 online$/ })).toBeVisible()
  await map.getByRole('button', { name: 'Close' }).click()
  await goTo(secondPage, 'Galley')
  await expect(secondPage.getByText('Visitor', { exact: true })).toBeVisible(soon)
  await expect(page.getByText('Camila', { exact: true })).toBeVisible(soon)
  await startMiniGame(page)
  expect(service.sent.join()).toContain('"talent":"visitor"')
  expect(service.sent.join()).not.toMatch(/zulema/i)
})

test('a phrase and an emote reach the others in the room and nobody in another, and what is typed reaches nobody', async ({ page, secondPage, service }) => {
  const bubbles = (on: Page) => on.locator('[class*=bubble]')
  const second = { timeout: 1000 }
  // With reduced motion the room is a still picture, so it changes only when someone does something.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const picture = () => page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await enterAs(secondPage, 'Camila Sosa')
  await closeMission(secondPage)
  await expect(page.getByText('Camila', { exact: true })).toBeVisible(soon)

  await secondPage.getByLabel('Message only you can see').fill('Nobody else reads this')
  await secondPage.getByRole('button', { name: 'Send' }).click()
  await expect(bubbles(secondPage)).toHaveText('Nobody else reads this')
  await secondPage.getByRole('button', { name: 'Mate, anyone?' }).click()
  await expect(bubbles(page)).toHaveText('Mate, anyone?', second)
  await expect(bubbles(page)).toBeVisible()
  await expect(page.getByRole('log')).toHaveText('Camila: Mate, anyone?')
  await expect(bubbles(secondPage).last()).toHaveText('Mate, anyone?')
  // Only the newest of another person, and it goes away.
  await secondPage.getByRole('button', { name: 'Need a hand?' }).click()
  await expect(bubbles(page)).toHaveText('Need a hand?', second)
  await expect(bubbles(page)).toHaveCount(0)

  // The player and the other, who stepped aside, are still.
  const before = await picture()
  await secondPage.getByRole('button', { name: 'Wave' }).click()
  await expect.poll(async () => (await picture()) === before, { ...second, intervals: [50] }).toBe(false)
  await expect.poll(async () => (await picture()) === before, soon).toBe(true)

  await goTo(secondPage, 'Galley')
  await secondPage.getByRole('button', { name: 'Just landed!' }).click()
  await expect(bubbles(secondPage)).toHaveText('Just landed!')
  await page.waitForTimeout(1000)
  await expect(bubbles(page)).toHaveCount(0)
  expect(service.sent.join()).toContain('"phrase":"just-landed"')
  expect(service.sent.join()).not.toMatch(/Nobody|Mate, anyone|Just landed!/)
})

test('with ten people talking at once the room can be used, and the bubbles go away', async ({ page, service }) => {
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await expect(page.getByText(/^\d+ online$/)).toHaveText('1 online')
  const { payload } = JSON.parse(service.sent.find((text) => text.includes('"track"'))!).payload
  const ids = Array.from({ length: 10 }, (_, i) => String(i).repeat(32))
  for (const id of ids) service.present(id, payload)
  await expect(page.getByText(/^\d+ online$/)).toHaveText('11 online')
  for (const id of ids) service.broadcast('phrase', { id, phrase: 'laptop', area: 'check-in' })
  const bubbles = page.locator('[class*=bubble]')
  await expect(bubbles).toHaveCount(10)
  const world = (await page.getByRole('application').locator('..').boundingBox())!
  for (const bubble of await bubbles.all()) {
    await expect(bubble).toHaveCSS('pointer-events', 'none')
    const { x, y, width, height } = (await bubble.boundingBox())!
    expect(Math.min(x - world.x, y - world.y, world.x + world.width - x - width, world.y + world.height - y - height)).toBeGreaterThanOrEqual(0)
  }
  await page.getByRole('button', { name: 'Talk to' }).click({ timeout: 2000 })
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(bubbles).toHaveCount(0)
})

test('with 30 people in each room, all talking, the player finds themselves and reaches the crew member and every door', async ({ page, service, hasTouch }) => {
  test.setTimeout(180_000)
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await expect(page.getByText(/^\d+ online$/)).toHaveText('1 online')
  const { payload } = JSON.parse(service.sent.find((text) => text.includes('"track"'))!).payload
  const others = Array.from({ length: 29 }, (_, i) => ({ id: i.toString(16).padStart(2, '0').repeat(16), ...service.present(i.toString(16).padStart(2, '0').repeat(16), payload) }))
  const names = page.locator('[class*=personName]')

  for (const area of Object.keys(rooms) as AreaId[]) {
    const { room, name } = rooms[area]
    // A third where everyone appears, and the rest all over the room, also in front of the doors.
    const free = room.floor.tiles.flatMap((row, y) => [...row].flatMap((_, x) => (isFree(room, { x, y }) ? [{ x, y }] : [])))
    const tiles = others.map((_, i) => (i % 3 ? free[(i * 7) % free.length] : { x: room.entry.x, y: room.entry.y }))
    for (const { to } of room.doors) {
      // From another room, because the map leaves whoever is already in this one where they stand.
      await goTo(page, rooms[to].name)
      await goTo(page, name)
      others.forEach(({ track }, i) => track({ ...payload, area, walks: 0, tile: tiles[i] }))
      await expect(names).toHaveCount(29)
      for (const { id } of others) service.broadcast('phrase', { id, phrase: 'first-day', area })
      await expect(page.locator('[class*=bubble]')).toHaveCount(29)
      // Those on the tile of the player step back.
      await page.waitForTimeout(600)
      for (const control of [page.locator('[class*=playerName]'), page.locator('[class*=crewStatus]'), ...(await page.getByRole('button', { name: /^Go to / }).all())]) {
        expect.soft(await isWhole(control), `${name}: ${await control.textContent()}`).toBe(true)
      }
      await page.getByRole('button', { name: 'Talk to' }).click()
      await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click()
      await goThroughDoor(page, rooms[to].name, hasTouch ? 'tap' : 'click')
    }
  }
})

test('every phrase is within reach of a finger, and the field stays in view over the keyboard of a phone', { tag: '@solo' }, async ({ page }) => {
  await enterAs(page, 'Martina López')
  await closeMission(page)
  const phrases = page.getByRole('group', { name: 'Phrases' }).getByRole('button')
  await expect(phrases).toHaveCount(8)
  for (const phrase of await phrases.all()) {
    await phrase.scrollIntoViewIfNeeded()
    await expect(phrase).toBeInViewport({ ratio: 0.99 })
    const { width, height } = (await phrase.boundingBox())!
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(44)
    await phrase.click()
    await expect(page.locator('[class*=bubble]').last()).toHaveText((await phrase.textContent())!)
  }
  await expectNoSidewaysScroll(page)
  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width, height: height - 300 })
  await page.getByLabel('Message only you can see').click()
  await page.keyboard.type('Hi')
  await expect(page.getByLabel('Message only you can see')).toBeInViewport({ ratio: 1 })
})

test('a lost connection hides the counter and comes back by itself, with nobody counted twice', async ({ page, secondPage, service }) => {
  const counter = page.getByText(/^\d+ online$/)
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await enterAs(secondPage, 'Camila Sosa')
  await closeMission(secondPage)
  await expect(counter).toHaveText('2 online')
  service.mode = 'full'
  service.cut({ ghosts: true })
  await expect(counter).toHaveCount(0)
  await goTo(page, 'Galley')
  service.mode = 'working'
  await expect(counter).toHaveText('2 online', { timeout: 15_000 })
})

test('the room appears as soon as with the switch off, however the service behaves', async ({ browser, baseURL }) => {
  test.skip(!!process.env.SITE_URL, 'It compares with a build that is not published.')
  // Five times each, in turns, so a slow moment of the computer counts for all.
  const modes: Mode[] = ['off', 'working', 'blocked', 'late', 'full']
  const visits = await Promise.all(
    modes.map(async (mode) => {
      const page = await (await browser.newContext({ baseURL: mode === 'off' ? offUrl : baseURL })).newPage()
      const service = createStandIn()
      if (mode === 'full') service.mode = 'full'
      await prepare(page, service, [], mode)
      await enterAs(page, 'Martina López')
      return { mode, page, times: [] as number[] }
    }),
  )
  for (let i = 0; i < 5; i++) {
    for (const { page, times } of visits) {
      await page.goto('about:blank')
      await page.goto('')
      const button = await page.getByRole('button', { name: 'Continue to the game' }).elementHandle()
      // Until the signs of the doors are placed, which comes with the first frame of the room.
      times.push(
        await button!.evaluate(
          (element) =>
            new Promise<number>((resolve) => {
              const start = performance.now()
              ;(element as HTMLElement).click()
              requestAnimationFrame(function look() {
                const sign = document.querySelector('[aria-label^="Go to"]')
                if (sign && getComputedStyle(sign).visibility === 'visible') resolve(performance.now() - start)
                else requestAnimationFrame(look)
              })
            }),
        ),
      )
    }
  }
  const [off, ...rest] = visits.map(({ mode, times }) => ({ mode, ms: times.sort((a, b) => a - b)[2] }))
  console.log([off, ...rest].map(({ mode, ms }) => `${mode} ${Math.round(ms)} ms`).join(', '))
  for (const { mode, ms } of rest) expect(ms - off.ms, mode).toBeLessThan(200)
  for (const { page } of visits) await page.context().close()
})

for (const mode of ['blocked', 'full', 'silent'] as const) {
  test(`with the service ${mode}, the game is played alone`, async ({ page, service }) => {
    if (mode === 'blocked') await page.routeWebSocket(/supabase/, (socket) => socket.close())
    else service.mode = mode
    await enterAs(page, 'Camila Sosa')
    await closeMission(page)
    // Less than the second that a first attempt takes to fail or to be repeated.
    await expect(page.getByRole('application')).toBeVisible({ timeout: 1000 })
    await goTo(page, 'Cockpit')
    await expect(await openCrewCard(page)).toContainText('you still need the stamps of')
    await expect(page.getByText(/ online$/)).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Taller takeoff', includeHidden: true })).toHaveCount(0)
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click()
    await page.getByRole('button', { name: 'Dance' }).click()
    await page.getByRole('button', { name: 'Hi!' }).click()
    await expect(page.locator('[class*=bubble]')).toHaveText('Hi!')
  })
}

test('the code of the live part loads after the game, which does not wait for it', async ({ page }) => {
  let asked = false
  await page.route(/\/connection-[^/]*\.js$/, () => {
    asked = true
    // Never answered.
  })
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await goTo(page, 'Galley')
  await expect.poll(() => asked).toBe(true)
  await earnStamp(page, 'Galley')
})

async function enterBoth(page: Page, secondPage: Page) {
  await enterAs(page, 'Martina López')
  await closeMission(page)
  await enterAs(secondPage, 'Camila Sosa')
  await closeMission(secondPage)
  for (const each of [page, secondPage]) await expect(each.getByText(/^\d+ online$/)).toHaveText('2 online')
}

test('one starts the Taller takeoff, it plays for both in different areas, and both buttons wait', async ({ page, secondPage }) => {
  await enterBoth(page, secondPage)
  await goTo(secondPage, 'Galley')
  const message = secondPage.getByLabel('Message only you can see')
  await message.fill('Half a mess')
  const flight = (await page.getByRole('button', { name: 'Boarding pass' }).textContent())!

  await sharedButton(page).click()
  await expect(countdownOf(page)).toContainText('You started a Taller takeoff')
  await expect(countdownOf(secondPage)).toContainText('Martina started a Taller takeoff', { timeout: 1000 })
  await expect(takeoffOf(page)).toBeVisible()
  await expect(takeoffOf(secondPage)).toBeVisible({ timeout: 1000 })
  for (const each of [page, secondPage]) {
    await expect(each.getByRole('heading', { name: 'Welcome aboard, everyone!' })).toBeInViewport({ ratio: 1, timeout: 30_000 })
    await expect(each.getByText('2 people were online')).toBeInViewport({ ratio: 1 })
  }
  await page.getByRole('button', { name: 'Skip' }).or(page.getByRole('button', { name: 'Back to the game' })).click()
  await expect(takeoffOf(page)).toHaveCount(0)
  // Only for who leaves it.
  await expect(takeoffOf(secondPage)).toBeVisible()
  await secondPage.keyboard.press('Escape')
  await expect(takeoffOf(secondPage)).toHaveCount(0)
  await expect(message).toHaveValue('Half a mess')
  await expect(message).toBeFocused()
  await expect(page.getByRole('button', { name: 'Boarding pass' })).toHaveText(flight)
  for (const each of [page, secondPage]) {
    await expect(sharedButton(each)).toBeDisabled()
    await expect(sharedButton(each)).toHaveText(/^Taller takeoff 1:\d\d$/)
    await expect(sharedButton(each)).toHaveAccessibleName('Taller takeoff, again in less than 2 minutes')
  }
})

for (const moment of ['countdown', 'takeoff'] as const) {
  test(`with the connection cut during the ${moment} of everyone, it plays to the end and the game goes on alone`, async ({ page, secondPage, service }) => {
    await enterBoth(page, secondPage)
    await sharedButton(secondPage).click()
    for (const each of [page, secondPage]) await expect((moment === 'countdown' ? countdownOf : takeoffOf)(each)).toBeVisible()
    service.mode = 'full'
    service.cut()
    for (const each of [page, secondPage]) await expect(each.getByRole('heading', { name: 'Welcome aboard, everyone!' })).toBeVisible({ timeout: 30_000 })
    await backToTheGame(page)
    await expect(page.getByText(/ online$/)).toHaveCount(0)
    await expect(sharedButton(page)).toHaveCount(0)
    for (const area of areas.slice(0, 4)) {
      await goTo(page, area)
      await earnStamp(page, area)
    }
    await goTo(page, 'Galley')
    await earnLastStamp(page, 'Galley')
  })
}

for (const way of ['button', 'keyboard'] as const) {
  test(`whoever stays with the ${way} goes on with their open pass, and the mini-game of the other waits during the takeoff`, async ({ page, secondPage }) => {
    await enterBoth(page, secondPage)
    await secondPage.getByRole('button', { name: 'Boarding pass' }).click()
    const pass = secondPage.getByRole('dialog').filter({ has: secondPage.getByRole('region', { name: 'Boarding pass' }) })
    await expect(pass).toBeVisible()

    await sharedButton(page).click()
    await page.getByRole('button', { name: 'Talk to' }).click()
    const game = page.locator('dialog', { hasText: 'Papers, please!' })
    const timeLeft = async () => Number(/(\d+) s/.exec((await game.textContent())!)![1])
    await expect(countdownOf(secondPage)).toBeVisible()
    if (way === 'button') await secondPage.getByRole('button', { name: 'Stay here' }).click()
    else await secondPage.keyboard.press('Escape')
    await expect(countdownOf(secondPage)).toHaveCount(0)
    await expect(pass).toBeVisible()

    await expect(takeoffOf(page)).toBeVisible()
    const before = await timeLeft()
    await page.waitForTimeout(3000)
    await page.keyboard.press('Escape')
    await expect(takeoffOf(page)).toHaveCount(0)
    expect(await timeLeft()).toBeGreaterThanOrEqual(before - 1)
    await expect(takeoffOf(secondPage)).toHaveCount(0)
    await expect(pass).toBeVisible()
    await expect(sharedButton(secondPage)).toBeDisabled()
  })
}

for (const [width, height] of [[360, 640], [640, 360]]) {
  test(`at ${width} x ${height} the countdown and the buttons are whole, off the room, and every crew member is within reach`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await enterAs(page, 'Martina López')
    await closeMission(page)
    const notCut = (element: Locator) => element.evaluate((node) => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight)
    await sharedButton(page).click()
    const countdown = countdownOf(page).locator('..')
    await expect(countdown).toBeInViewport({ ratio: 1 })
    expect(await notCut(countdown)).toBe(true)
    const { y, height: tall } = (await countdown.boundingBox())!
    expect(y + tall).toBeLessThanOrEqual((await page.getByRole('application').locator('..').boundingBox())!.y)
    await page.getByRole('button', { name: 'Stay here' }).click()
    for (const name of ['Switch profile or role', 'Preview takeoff', 'Taller takeoff']) expect(await notCut(page.getByRole('button', { name }))).toBe(true)
    await expectNoSidewaysScroll(page)
    for (const area of areas) {
      await goTo(page, area)
      // Where they are, so it fails when they are out of view.
      await page.getByRole('button', { name: 'Talk to' }).click()
      await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click()
    }
  })
}
