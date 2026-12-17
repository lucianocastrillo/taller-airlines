import { expect, type Page } from '@playwright/test'

// Each mini-game as what to press and how long to wait first, in milliseconds. The rules have no chance in them.
const moves: Record<string, [number, string][]> = {
  'Check-in counter': [
    [500, 'Sign the contract'],
    [300, 'ID card'],
    [300, 'Identity slot'],
    [300, 'Diploma'],
    [300, 'Studies slot'],
    [300, 'Bank form'],
    [300, 'Payments slot'],
  ],
  'Security checkpoint': [[1700, 'Walk'], ...Array.from({ length: 7 }, (): [number, string] => [100, 'Walk'])],
  'Boarding gate': [
    [1700, 'Answer the phone'],
    [4000, 'Answer the phone'],
    [3500, 'Answer the phone'],
  ],
  'Cargo hold': [
    [4600, 'Catch'],
    [300, 'Laptops'],
  ],
  Galley: [
    [500, 'Yerba'],
    [1700, 'Hot water'],
    [300, 'Straw'],
  ],
}

// What each does wrong, after the same waits.
const mistakes: Record<string, [number, string][]> = {
  'Check-in counter': [...moves['Check-in counter'].slice(0, 2), [300, 'Studies slot']],
  'Security checkpoint': [[14_100, '']],
  'Boarding gate': [[4100, '']],
  'Cargo hold': [[2000, 'Catch']],
  Galley: [[500, 'Yerba'], [300, 'Hot water']],
}

export type Input = 'click' | 'tap' | 'keyboard'

// With the keyboard, only the keys that a person has: Tab until it is there, and Enter.
async function press(page: Page, name: string, input: Input) {
  const button = page.getByRole('dialog').getByRole('button', { name })
  if (input !== 'keyboard') return button[input]()
  for (let i = 0; !(await button.evaluate((element) => element === document.activeElement)); i++) {
    expect(i, `Tab reaches ${name}`).toBeLessThan(10)
    await page.keyboard.press('Tab')
  }
  await page.keyboard.press('Enter')
}

async function make(page: Page, list: [number, string][], input: Input) {
  for (const [wait, name] of list) {
    await page.clock.runFor(wait)
    if (name) await press(page, name, input)
  }
}

/** Starts the mini-game of the area, with the clock of the page stopped. */
export async function startMiniGame(page: Page, input: Input = 'click') {
  const talk = page.getByRole('button', { name: 'Talk to' })
  // With the clock stopped, the view would not finish moving to where the button can be pressed.
  await talk.click({ trial: true })
  await page.clock.pauseAt(await page.evaluate(() => Date.now()))
  if (input === 'keyboard') {
    await talk.focus()
    await page.keyboard.press('Enter')
  } else await talk[input]()
  // The talent walks up to the crew member first.
  const started = page.getByRole('progressbar', { name: 'Time left' })
  await expect(async () => {
    await page.clock.runFor(50)
    await expect(started).toBeVisible({ timeout: 1 })
  }).toPass({ intervals: [0] })
}

/** Loses the mini-game that is open, and tries again. */
export async function missMiniGame(page: Page, area: string, input: Input = 'click', onMissed?: () => Promise<void>) {
  await make(page, mistakes[area], input)
  const again = page.getByRole('button', { name: 'Try again' })
  await expect(again).toBeFocused()
  await expect(page.getByRole('dialog').getByRole('status')).toContainText('No worries, try again!')
  await onMissed?.()
  await press(page, 'Try again', input)
  await expect(again).toHaveCount(0)
}

/** Wins the mini-game that is open, and lets the clock go on. */
export async function finishMiniGame(page: Page, area: string, input: Input = 'click') {
  await make(page, moves[area], input)
  await expect(page.getByRole('progressbar', { name: 'Time left' })).toHaveCount(0)
  await page.clock.resume()
}

/** Earns the fifth stamp, whose celebration leads to the takeoff, and skips to the final card. */
export async function earnLastStamp(page: Page, area: string) {
  await startMiniGame(page)
  await finishMiniGame(page, area)
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Skip' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome to Taller' })).toBeVisible()
}

/** Earns the stamp of the area and closes its celebration. */
export async function earnStamp(page: Page, area: string) {
  await startMiniGame(page)
  await finishMiniGame(page, area)
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}
