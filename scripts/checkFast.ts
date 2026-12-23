// The check of one work order: npm run check:fast -- "<part of a La Docta journey title, or a regular expression>".
// The type check, the build, the La Docta journeys that match, and one short journey of Taller Airlines as a smoke test.
// The full `npm run check` still runs before every publish.
import { execFileSync } from 'node:child_process'

const filter = process.argv[2]
if (!filter) {
  console.error('Say which La Docta journeys to run, for example: npm run check:fast -- "rolls"')
  process.exit(1)
}
const smoke = 'a talent makes an avatar, visits the six areas'

const run = (...args: string[]) => execFileSync('npx', args, { stdio: 'inherit' })
run('tsc')
run('vite', 'build')
// One run, so the servers start once. Only La Docta journeys are in project la-docta, and only Taller Airlines ones in desktop.
run('playwright', 'test', '--project', 'la-docta', '--project', 'desktop', '--grep', `${filter}|${smoke}`)
