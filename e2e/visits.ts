import { expect, type Page } from '@playwright/test'
import { offPort } from './ports.ts'

export const sizes = {
  desktop: { viewport: { width: 1280, height: 800 } },
  phone: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
}

// How the service behaves: late answers after 30 seconds, cut ends the connection in the middle of every walk, and off
// is the game with its switch off.
export type Mode = 'working' | 'blocked' | 'late' | 'full' | 'cut' | 'off'

// The same game built with the switch off (vite.off.config.ts).
export const offUrl = `http://localhost:${offPort}/taller-airlines/`

export const areas = ['Check-in counter', 'Security checkpoint', 'Boarding gate', 'Cargo hold', 'Galley', 'Cockpit']

// The day of every visit, so the tests do not depend on the day they run. Only the date stands still, not the timers.
export const today = new Date('2027-03-10T12:00-03:00')

export async function enterAs(page: Page, name: string) {
  await page.goto('')
  await page.getByRole('button', { name: 'Start your flight' }).click()
  await page.getByRole('button', { name: 'Use a demo profile' }).click()
  await page.getByRole('button', { name }).click()
  await createAvatar(page, name)
  await page.getByRole('button', { name: 'Enter the airport' }).click()
}

export async function enterWithName(page: Page, name: string) {
  await page.goto('')
  await page.getByRole('button', { name: 'Start your flight' }).click()
  await page.getByRole('textbox', { name: 'First name' }).fill(name)
  await page.getByRole('button', { name: 'Continue' }).click()
  await createAvatar(page, name)
  await page.getByRole('button', { name: 'Enter the airport' }).click()
}

export async function createAvatar(page: Page, name: string) {
  // Beside the avatar, the first row of colors is in view without scrolling.
  await expect(page.getByRole('radio').first()).toBeInViewport({ ratio: 1 })
  await page.getByRole('combobox', { name: 'Top' }).selectOption('blazer')
  await page.getByRole('button', { name: 'Save and get my boarding pass' }).click()
  await expect(page.getByRole('region', { name: 'Boarding pass' })).toContainText(name)
}

// The card that says what to do, on entering.
export async function closeMission(page: Page) {
  const mission = page.getByRole('dialog', { name: 'Collect your 5 stamps and take off' })
  await expect(mission).toContainText('Meet the crew in each area to get your boarding pass stamped.')
  await mission.getByRole('button').click()
  await expect(mission).toBeHidden()
}

export async function goTo(page: Page, area: string) {
  const map = await openMap(page)
  await map.getByRole('button', { name: area }).click()
  await expect(map).toBeHidden()
  await expectArea(page, area)
}

export async function openMap(page: Page) {
  await page.getByRole('button', { name: 'Airport map' }).click()
  const map = page.getByRole('dialog', { name: 'Airport map' })
  await expect(map).toBeVisible()
  return map
}

export async function expectArea(page: Page, area: string) {
  await expect(page.getByRole('application', { name: area })).toBeVisible()
  // Clicks do nothing until the new room is uncovered.
  await expect(page.locator('[class*=cover]')).toHaveCount(0)
}

export const countdownOf = (page: Page) => page.getByRole('alert').filter({ hasText: 'started a Taller takeoff' })
export const takeoffOf = (page: Page) => page.getByRole('dialog', { name: 'Takeoff', exact: true })
export const sharedButton = (page: Page) => page.getByRole('button', { name: 'Taller takeoff', includeHidden: true })
