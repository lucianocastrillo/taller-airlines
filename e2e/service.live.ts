import { expect, test as base, type Page } from '@playwright/test'
import { toPixels } from '../src/engine/iso.ts'
import { checkIn } from '../src/rooms/checkIn.ts'
import { channelFor } from '../src/live/config.ts'
import { expectOnlyIds, visitTogether } from './together.ts'
import { sizes } from './visits.ts'

// Against the real service: npm run test:live. It uses up messages of the month, so it is not part of npm run check.
const VISITORS = 20
const MINUTES = 2
// Counting each delivered copy, in the free plan.
const MESSAGES_PER_SECOND = 100

type Message = { topic: string; event: string; payload: { status?: string } }

// What the games send and receive, and what the service refuses or ends.
const test = base.extend<{ sent: string[]; received: string[]; problems: string[]; open: (size: keyof typeof sizes) => Promise<Page> }>({
  sent: async ({}, use) => use([]),
  received: async ({}, use) => use([]),
  problems: async ({}, use) => use([]),
  open: async ({ browser, sent, received, problems }, use) => {
    let closing = false
    await use(async (size) => {
      const page = await (await browser.newContext(sizes[size])).newPage()
      page.on('pageerror', (error) => problems.push(error.message))
      page.on('close', () => (closing = true))
      page.on('websocket', (socket) => {
        socket.on('framesent', ({ payload }) => sent.push(String(payload)))
        socket.on('framereceived', ({ payload }) => {
          received.push(String(payload))
          const { event, payload: answer } = JSON.parse(String(payload)) as Message
          if (event === 'phx_error' || event === 'phx_close' || answer.status === 'error') problems.push(String(payload))
        })
        socket.on('close', () => closing || problems.push('The service ended a connection'))
      })
      return page
    })
    expect(problems).toEqual([])
    expect(new Set(sent.map((text) => (JSON.parse(text) as Message).topic).filter((topic) => topic !== 'phoenix'))).toEqual(new Set([`realtime:${channelFor('localhost')}`]))
    expectOnlyIds(sent)
  },
})

test('two visitors, one at each size, do everything together', async ({ open }) => {
  const times = await visitTogether(await open('desktop'), await open('phone'))
  console.log(times.map(([step, ms]) => `${String(ms).padStart(6)} ms  ${step}`).join('\n'))
})

test(`${VISITORS} visitors walk and talk in one room for ${MINUTES} minutes`, async ({ open, sent, received }) => {
  const pages: Page[] = []
  for (let i = 0; i < VISITORS; i++) {
    const page = await open('phone')
    await page.goto('#/game')
    pages.push(page)
  }
  for (const page of pages) await expect(page.getByText(/^\d+ online$/)).toHaveText(new RegExp(`^(${VISITORS}|[2-9]\\d) online$`), { timeout: 30_000 })

  // Where the free tiles are from the feet of the crew member, in art pixels.
  const { crew, doors, floor } = checkIn
  const from = toPixels(crew)
  const isDoorOrCrew = (x: number, y: number) => [crew, ...doors].some((tile) => tile.x === x && tile.y === y)
  const tiles = floor.tiles.flatMap((row, y) => [...row].flatMap((tile, x) => (tile === '.' && !isDoorOrCrew(x, y) ? [{ x: toPixels({ x, y }).x - from.x, y: toPixels({ x, y }).y - from.y }] : [])))
  const count = (messages: string[]) => messages.filter((text) => ['broadcast', 'presence', 'presence_diff'].includes((JSON.parse(text) as Message).event)).length
  const before = [count(sent), count(received)]

  const seen = await Promise.all(pages.map((page, i) => page.evaluate(playAlone, { tiles, start: i * 100, ms: MINUTES * 60_000 })))
  const perSecond = [count(sent) - before[0], count(received) - before[1]].map((messages) => messages / (MINUTES * 60))
  const longestStill = Math.max(...seen.map(({ still }) => still))
  // Everyone receives what each one sends, so the messages grow with the square of the people.
  const fit = Math.floor(Math.sqrt(MESSAGES_PER_SECOND / (perSecond[0] / VISITORS)))
  console.log(`${perSecond[0].toFixed(1)} messages a second sent and ${perSecond[1].toFixed(1)} received, ${(perSecond[0] + perSecond[1]).toFixed(0)} in all`)
  console.log(`Longest time without a new frame: ${Math.round(longestStill)} ms`)
  console.log(`People this active that fit in ${MESSAGES_PER_SECOND} messages a second: ${fit}`)
  expect(seen.filter(({ lost }) => lost)).toEqual([])
  expect(longestStill).toBeLessThan(1000)
})

// In the page: a walk every 2 seconds, and a phrase or an emote every 10.
async function playAlone({ tiles, start, ms }: { tiles: { x: number; y: number }[]; start: number; ms: number }) {
  const any = <T>(list: ArrayLike<T>) => list[Math.floor(Math.random() * list.length)]
  const seen = { still: 0, lost: false }
  let last = performance.now()
  requestAnimationFrame(function look(now) {
    seen.still = Math.max(seen.still, now - last)
    last = now
    requestAnimationFrame(look)
  })
  // The counter hides when the connection is lost.
  setInterval(() => (seen.lost ||= !/\d online/.test(document.body.innerText)), 250)
  setTimeout(() => {
    setInterval(() => {
      const crew = document.querySelector('button[aria-label^="Talk to"]')!.getBoundingClientRect()
      const tile = any(tiles)
      const scale = crew.width / 24
      document.querySelector('canvas')!.dispatchEvent(new MouseEvent('click', { clientX: crew.left + crew.width / 2 + tile.x * scale, clientY: crew.bottom + tile.y * scale, bubbles: true }))
    }, 2000)
    setInterval(() => any(document.querySelectorAll<HTMLElement>('[role=group] button')).click(), 10_000)
  }, start)
  await new Promise((resolve) => setTimeout(resolve, ms))
  return seen
}
