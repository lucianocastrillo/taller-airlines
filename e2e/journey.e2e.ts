import { expect, test as base, type Page } from '@playwright/test'
import { createStandIn, type StandIn } from '../src/live/standIn.ts'

const areas = ['Check-in counter', 'Security checkpoint', 'Boarding gate', 'Cargo hold', 'Galley', 'Cockpit']

// The day of every visit, so the tests do not depend on the day they run. Only the date stands still, not the timers.
const today = new Date('2027-03-10T12:00-03:00')

// Every test also fails on an error in the console, which includes files that do not load, and on an uncaught one.
// The pages of a test meet in a stand-in: none reaches the real service, not even on the published site.
const test = base.extend<{ errors: string[]; service: StandIn; secondPage: Page }>({
  service: async ({}, use) => use(createStandIn()),
  errors: [
    async ({ page, service }, use) => {
      const errors: string[] = []
      await prepare(page, service, errors)
      await use(errors)
      expect(errors).toEqual([])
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

async function prepare(page: Page, service: StandIn, errors: string[]) {
  await page.clock.setFixedTime(today)
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  page.on('pageerror', (error) => errors.push(error.message))
  await page.routeWebSocket(/supabase/, (socket) => {
    const connection = service.connect(
      (text) => socket.send(text),
      () => socket.close(),
    )
    socket.onMessage((message) => connection.receive(String(message)))
    socket.onClose(() => {
      connection.close()
      socket.close()
    })
    page.on('close', connection.close)
  })
}

async function enterAs(page: Page, name: string) {
  await page.goto('')
  await page.getByRole('button', { name: "I'm a new talent" }).click()
  await page.getByRole('button', { name }).click()
  // Beside the avatar, the first row of colors is in view without scrolling.
  await expect(page.getByRole('radio').first()).toBeInViewport({ ratio: 1 })
  await page.getByRole('combobox', { name: 'Top' }).selectOption('blazer')
  await page.getByRole('button', { name: 'Save and get my boarding pass' }).click()
  await expect(page.getByRole('region', { name: 'Boarding pass' })).toContainText(name)
  await page.getByRole('button', { name: 'Enter the airport' }).click()
}

// The card that says what to do, on entering.
async function closeMission(page: Page) {
  const mission = page.getByRole('dialog', { name: 'Collect your 5 stamps and take off' })
  await expect(mission).toContainText('Meet the crew in each area to get your boarding pass stamped.')
  await mission.getByRole('button').click()
  await expect(mission).toBeHidden()
}

async function goTo(page: Page, area: string) {
  await expect(page.getByRole('application')).toBeVisible()
  // On a narrow screen the list starts closed.
  const toggle = page.getByRole('button', { name: 'Show areas' })
  if (await toggle.isVisible()) await toggle.click()
  await page.getByRole('listitem').getByRole('button', { name: area }).click()
  await expect(page.getByRole('application', { name: area })).toBeVisible()
  // Clicks do nothing until the new room is uncovered.
  await expect(page.locator('[class*=cover]')).toHaveCount(0)
}

// Clicks where the crew member is, so it fails when they are out of view.
async function openCrewCard(page: Page) {
  await page.getByRole('button', { name: 'Talk to' }).click()
  const card = page.getByRole('dialog')
  await expect(card).toContainText('What we do for you')
  return card
}

async function expectNoSidewaysScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
}

test('a talent makes an avatar, visits the six areas, meets each crew and previews takeoff', async ({ page }) => {
  await enterAs(page, 'Martina López')
  await closeMission(page)

  for (const area of areas) {
    await goTo(page, area)
    await expectNoSidewaysScroll(page)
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

test('a talent collects the five stamps, takes off and gets the stamped pass', async ({ page }) => {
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
    const card = await openCrewCard(page)
    await expect(card.getByRole('status').filter({ hasText: 'stamps' })).toHaveText(`Stamp collected! ${i + 1} of 5 stamps`)
    await card.getByRole('button', { name: 'Close' }).click()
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

test('a stamp is a step done, a visit from the entry starts from zero, and a reset brings back the demo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await enterAs(page, 'Martina López')
  await closeMission(page)
  const card = await openCrewCard(page)
  await expect(card.getByRole('status')).toHaveText('Stamp collected! 1 of 5 stamps')
  expect(await card.evaluate((dialog) => dialog.getAnimations({ subtree: true }).filter((a) => (a as CSSAnimation).animationName?.includes('stamp')).length)).toBe(0)
  await card.getByRole('button', { name: 'Close' }).click()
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

test('staff changes a step, the talent finds it and gets the laptop delivered, and the tracking stays, also after a reload', async ({ page }) => {
  await page.goto('')
  await page.getByRole('button', { name: "I'm Taller staff" }).click()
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
    // Talking to the crew of the cargo hold delivers it.
    await expect(card.locator('[aria-current=step]')).toHaveText('Delivered')
    await card.getByRole('button', { name: 'Close' }).click()
  }

  await goTo(page, 'Cargo hold')
  await expectChanges()
  await page.reload()
  await expect(page.getByRole('application', { name: 'Cargo hold' })).toBeVisible()
  await expectChanges()

  await page.goto('#/staff')
  await expect(page.getByLabel('Laptop, Agustina Romero')).toHaveValue('delivered')
  await expect(page.getByLabel('Courier, Agustina Romero')).toHaveValue('Nimbus Parcel')
  await expect(page.getByLabel('Tracking number, Agustina Romero')).toHaveValue('NMB-777001')
})

test('on the start date, a talent with every step done takes off without asking', async ({ page }) => {
  // From the entry the steps would start from zero.
  await page.goto('#/staff')
  await page.getByRole('link', { name: 'Open the game as Tomás Herrera' }).click()
  await expect(page.getByRole('dialog', { name: 'Takeoff' })).toBeVisible()
  await page.getByRole('button', { name: 'Back to the game' }).click({ timeout: 30_000 })
  await expect(page.getByRole('button', { name: 'Boarding pass' })).toContainText('Departed')
})

test('on the start date, the fifth stamp takes off, and its card waits for the end', async ({ page }) => {
  await enterAs(page, 'Camila Sosa')
  await closeMission(page)
  for (const area of areas.slice(0, 4)) {
    await goTo(page, area)
    await (await openCrewCard(page)).getByRole('button', { name: 'Close' }).click()
  }
  await goTo(page, 'Galley')
  await page.getByRole('button', { name: 'Talk to' }).click()
  await expect(page.getByRole('dialog', { name: 'Takeoff' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(1)
  await page.getByRole('button', { name: 'Skip' }).click()
  await expect(page.getByRole('dialog').getByRole('status')).toHaveText('Stamp collected! 5 of 5 stamps')
})

test('on the start date, a talent with steps missing holds for clearance', async ({ page }) => {
  await enterAs(page, 'Camila Sosa')
  await closeMission(page)
  await expect(page.getByRole('button', { name: 'Boarding pass' })).toContainText('Holding for clearance')
  await goTo(page, 'Cockpit')
  await expect(await openCrewCard(page)).toContainText('we cannot take off until these steps are done')
})

test('when the start date arrives with the game open, the pass and the card change by themselves', async ({ page }) => {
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

test('the first visit downloads less than 2 MB', async ({ page }) => {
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

test('two visitors see how many are online and where, until one leaves', async ({ page, secondPage, service }) => {
  const counter = page.getByText(/^\d+ online$/)
  const secondCounter = secondPage.getByText(/^\d+ online$/)
  // On a phone the list is closed.
  const peopleIn = (area: string, people: number) => page.getByRole('button', { name: new RegExp(`^${area}, .*${people} here$`), includeHidden: true })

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

  await expect(peopleIn('Check-in counter', 2)).toHaveCount(1)
  await goTo(secondPage, 'Galley')
  await expect(peopleIn('Check-in counter', 1)).toHaveCount(1)
  await expect(peopleIn('Galley', 1)).toHaveCount(1)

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
  await (await openCrewCard(page)).getByRole('button', { name: 'Close' }).click()
})
