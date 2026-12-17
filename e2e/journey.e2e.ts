import { expect, test as base, type Page } from '@playwright/test'

const areas = ['Check-in counter', 'Security checkpoint', 'Boarding gate', 'Cargo hold', 'Galley', 'Cockpit']

// The day of every visit, so the tests do not depend on the day they run. Only the date stands still, not the timers.
const today = new Date('2027-03-10T12:00-03:00')

// Every test also fails on an error in the console, which includes files that do not load, and on an uncaught one.
const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = []
      await page.clock.setFixedTime(today)
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
      page.on('pageerror', (error) => errors.push(error.message))
      await use(errors)
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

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
  await expect(page.getByRole('button', { name: 'Boarding pass' })).toContainText('1 of 5 steps done Boarding')
})

test('staff changes a step and the tracking, and the talent finds both, also after a reload', async ({ page }) => {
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
    await expect(card).toContainText('Courier: Nimbus Parcel')
    await expect(card).toContainText('Tracking number: NMB-777001')
    await expect(card.locator('[aria-current=step]')).toHaveText('In transit')
    await card.getByRole('button', { name: 'Close' }).click()
  }

  await goTo(page, 'Cargo hold')
  await expectChanges()
  await page.reload()
  await expect(page.getByRole('application', { name: 'Cargo hold' })).toBeVisible()
  await expectChanges()
})

test('on the start date, a talent with every step done takes off without asking', async ({ page }) => {
  await enterAs(page, 'Tomás Herrera')
  await expect(page.getByRole('dialog', { name: 'Takeoff' })).toBeVisible()
  await page.getByRole('button', { name: 'Back to the game' }).click({ timeout: 30_000 })
  await expect(page.getByRole('button', { name: 'Boarding pass' })).toContainText('Departed')
})

test('on the start date, a talent with steps missing holds for clearance', async ({ page }) => {
  await enterAs(page, 'Camila Sosa')
  await expect(page.getByRole('button', { name: 'Boarding pass' })).toContainText('Holding for clearance')
  await goTo(page, 'Cockpit')
  await expect(await openCrewCard(page)).toContainText('we cannot take off until these steps are done')
})

test('when the start date arrives with the game open, the pass and the card change by themselves', async ({ page }) => {
  await enterAs(page, 'Martina López')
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
