import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, test } from 'vitest'
import { wardrobe } from '../../avatar/wardrobe.ts'
import { getCurrentTalent, resetDemo, setAvatar } from '../../data/talents.ts'
import { choiceName } from '../../ui/choiceName.ts'
import { TopBar } from '../game/TopBar.tsx'
import { AvatarCreator, randomLook } from './AvatarCreator.tsx'
import { EntryScreen } from './EntryScreen.tsx'

const buttons = (html: string) => [...html.matchAll(/<button[^>]*>([^<]*)/g)].map(([, text]) => text.replace('&#x27;', "'"))

beforeEach(resetDemo)

test('a first visit offers one button to start, leaves the staff view as a link at the bottom, and says that the data is demo data', () => {
  const html = renderToStaticMarkup(<EntryScreen />)
  expect(buttons(html)).toEqual(['Start your flight'])
  expect(html).toMatch(/demo data.*<a [^>]*href="#\/staff">Staff demo<\/a><\/p><\/div><\/div><\/main>$/)
  expect(html).toMatch(/Welcome to <img src="[^"]*brand\/taller-wordmark-white-color\.svg" alt="Taller"/)
  expect(html).toContain('Every new hire is a flight. No laptop, no takeoff.')
})

test('the night scene is hidden from screen readers and has nothing to focus', () => {
  const html = renderToStaticMarkup(<EntryScreen />)
  expect(html).toMatch(/<div class="[^"]*" aria-hidden="true"><canvas class="[^"]*"><\/canvas><\/div>/)
})

test('a talent who already created an avatar can continue, or change profile or avatar', () => {
  setAvatar(getCurrentTalent().id, { top: 'shirt' })
  const html = renderToStaticMarkup(<EntryScreen />)
  expect(html).toContain(`Welcome back, ${getCurrentTalent().name}`)
  expect(buttons(html)).toEqual([
    'Start your flight', 'Continue to the game', 'Change profile', 'Change avatar',
  ])
})

test('the creator offers every choice of the wardrobe, with the current look selected', () => {
  const { avatar } = getCurrentTalent()
  const html = renderToStaticMarkup(<AvatarCreator look={avatar} onChange={() => {}} />)
  const { skin, hairColor, ...garments } = wardrobe

  const offered = [...html.matchAll(/<option[^>]*>([^<]*)/g)].map(([, id]) => id)
  expect(offered).toEqual(Object.values(garments).flatMap((options) => Object.keys(options).map(choiceName)))
  expect(offered).toEqual(expect.arrayContaining(['T-shirt', 'None']))
  expect([...html.matchAll(/<option[^>]* selected=""[^>]*>([^<]*)/g)].map(([, id]) => id)).toEqual([
    avatar.hairStyle, avatar.top, avatar.bottom, avatar.shoes, avatar.accessory,
  ].map(choiceName))
  expect(html.match(/type="radio"/g)).toHaveLength(Object.keys(skin).length + Object.keys(hairColor).length)
  expect(html).toContain(`Skin: ${choiceName(avatar.skin)}`)
  expect(html).toContain(`Hair color: ${choiceName(avatar.hairColor)}`)
})

test('a random look has a wardrobe choice for every part', () => {
  const look = randomLook()
  expect(Object.keys(look)).toEqual(Object.keys(wardrobe))
  for (const [slot, options] of Object.entries(wardrobe)) expect(Object.keys(options)).toContain(look[slot as keyof typeof look])
})

test('the game has a way back to the entry', () => {
  expect(renderToStaticMarkup(<TopBar />)).toContain('Switch profile or role')
})
