import { expect, type Page } from '@playwright/test'
import { wardrobe } from '../src/avatar/wardrobe.ts'
import { AREA_IDS, TALENT_IDS } from '../src/data/talents.ts'
import { steps } from '../src/engine/route.ts'
import { EMOTES, PHRASE_IDS } from '../src/live/contract.ts'
import { closeMission, enterAs, enterWithName, goTo, sharedButton, takeoffOf } from './visits.ts'

// Two visitors from the first to the last thing they do together, in the stand-in and in the real service.

// On every page, when the last click or key was. Both pages are on this computer, so they share its clock.
function watchPresses() {
  for (const kind of ['click', 'keydown']) addEventListener(kind, () => Object.assign(window, { pressedAt: performance.timeOrigin + performance.now() }), true)
}

type Seen = { text?: string; gone?: boolean; leftOf?: number; pictureOtherThan?: string }

/** Plays it and returns how many milliseconds each step took to reach the other, from the click or key. */
export async function visitTogether(page: Page, other: Page) {
  const times: [string, number][] = []
  for (const each of [page, other]) await each.addInitScript(watchPresses)

  // Does it on one page, and waits for what the other one has to see, looking at every frame.
  async function reach(step: string, from: Page, to: Page, act: () => Promise<unknown>, seen: Seen) {
    const arrived = to.waitForFunction(
      ({ text, gone, leftOf, pictureOtherThan }) => {
        const canvas = document.querySelector('canvas')
        const element = [...document.querySelectorAll<HTMLElement>('[class*=personName], [class*=bubble], [role=alert]')].find((one) => text && one.textContent!.includes(text))
        const done = pictureOtherThan
          ? canvas!.toDataURL() !== pictureOtherThan
          : gone
            ? canvas && !element
            : element && getComputedStyle(element).visibility === 'visible' && (leftOf === undefined || element.getBoundingClientRect().left < leftOf)
        return done && performance.timeOrigin + performance.now()
      },
      seen,
      { polling: 'raf', timeout: 15_000 },
    )
    const [at] = await Promise.all([arrived, act()])
    const pressed = from.isClosed() ? 0 : await from.evaluate(() => (window as unknown as { pressedAt: number }).pressedAt)
    times.push([step, Math.round(((await at.jsonValue()) as number) - pressed)])
  }

  await enterAs(page, 'Martina López')
  await closeMission(page)
  await expect(page.getByText(/^\d+ online$/)).toBeVisible({ timeout: 30_000 })
  await reach('enter the room', other, page, () => enterWithName(other, 'Zulema'), { text: 'Visitor' })
  await closeMission(other)
  await expect(other.getByText('Martina', { exact: true })).toBeVisible()

  // Only for whoever types it.
  await other.getByLabel('Message only you can see').fill('Nobody else reads this')
  await other.getByRole('button', { name: 'Send' }).click()
  await expect(other.getByText('Nobody else reads this')).toBeVisible()

  // On the tile where both appear, one steps aside first.
  await page.waitForTimeout(1000)
  const left = () => page.getByText('Visitor', { exact: true }).evaluate((name) => name.getBoundingClientRect().left)
  await other.getByRole('application').focus()
  await reach('walk', other, page, () => other.keyboard.press('ArrowDown'), { text: 'Visitor', leftOf: (await left()) - 4 })
  await reach('phrase', other, page, () => other.getByRole('button', { name: 'Mate, anyone?' }).click(), { text: 'Mate, anyone?' })
  await reach('phrase back', page, other, () => page.getByRole('button', { name: 'Hi!' }).click(), { text: 'Hi!' })

  // With reduced motion the room is a still picture, so it changes only when someone does something.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(2000)
  const picture = await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  await reach('emote', other, page, () => other.getByRole('button', { name: 'Wave' }).click(), { pictureOtherThan: picture })
  await page.emulateMedia({ reducedMotion: null })

  await reach('leave for another area', other, page, () => goTo(other, 'Galley'), { text: 'Visitor', gone: true })
  await reach('meet in that area', page, other, () => goTo(page, 'Galley'), { text: 'Martina' })

  await reach('start the Taller takeoff', page, other, () => sharedButton(page).click(), { text: 'Martina started a Taller takeoff' })
  for (const each of [page, other]) await expect(takeoffOf(each)).toBeVisible()
  for (const each of [page, other]) {
    await expect(each.getByRole('heading', { name: 'Welcome aboard, everyone!' })).toBeVisible({ timeout: 30_000 })
    await each.keyboard.press('Escape')
    await expect(takeoffOf(each)).toHaveCount(0)
  }

  const closedAt = performance.timeOrigin + performance.now()
  await reach('close the game', other, page, () => other.close(), { text: 'Visitor', gone: true })
  times.at(-1)![1] = Math.round(times.at(-1)![1] - closedAt)
  return times
}

// Every text that may leave a game: ids from fixed lists, and the words of the protocol.
const words = new Set([
  ...['topic', 'event', 'payload', 'ref', 'join_ref', 'type', 'config', 'private', 'access_token', 'key', 'presence', 'enabled', 'broadcast', 'ack', 'self', 'postgres_changes'],
  ...['phoenix', 'realtime:airport', 'realtime:airport-local', 'heartbeat', 'phx_join', 'phx_leave', 'track', 'untrack', ''],
  ...['id', 'talent', 'avatar', 'area', 'tile', 'x', 'y', 'facing', 'walks', 'walk', 'phrase', 'emote', 'takeoff', 'ago'],
  ...[...TALENT_IDS, ...AREA_IDS, ...PHRASE_IDS, ...EMOTES, ...Object.keys(steps)],
  ...Object.entries(wardrobe).flatMap(([slot, choices]) => [slot, ...Object.keys(choices)]),
])

/** Fails when there is anything else than ids, tiles and times in what the games sent. */
export function expectOnlyIds(sent: string[]) {
  const texts = sent.flatMap((message) => message.match(/"(?:[^"\\]|\\.)*"/g) ?? []).map((text) => JSON.parse(text) as string)
  // Refs are numbers, and the id of a visitor is made at random.
  expect([...new Set(texts)].filter((text) => !words.has(text) && !/^(\d+|[0-9a-f]{32})$/.test(text))).toEqual([])
}
