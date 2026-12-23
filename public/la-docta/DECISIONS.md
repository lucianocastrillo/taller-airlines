# Decisions

## Stage 1: Publish

- **Served from `public/`, no build step.** Vite copies `public/la-docta/` into `dist/la-docta/` as is, and the normal `npm run deploy` publishes it at `/taller-airlines/la-docta/`. Its relative paths (`vendor/three.min.js`, `game.js`, ...) work under that subpath, so nothing in the game changed.
- **Only Vitest needed an exclude.** `tsc` already compiles only `src`, `scripts`, `e2e` and the config files, Playwright only looks in `e2e/`, and the repo has no linter. Vitest scans the whole repo, so `vite.config.ts` adds `public/la-docta/**` to its default excludes.
- **The 2 MB limit is untouched.** It measures the first visit to Taller Airlines, which never loads La Docta (about 1 MB, mostly `vendor/three.min.js`).
- **`README.md` and `MENSAJE_PARA_CHIRON.md` are published too**, because everything in `public/` is copied. Neither holds personal data or secrets.

## Stage 2: Multiplayer check

Checked on 2026-12-23 with two Chromium contexts (`e2e/laDocta.live.ts`, run by `npm run test:live`), against the real Supabase project on the channel `la-docta`. Passed twice in a row.

- **Supabase is up, not paused.** Both browsers join `la-docta` and exchange presence and broadcasts.
- **The checks ran locally, not on the published page.** La Docta is not live yet (`/taller-airlines/la-docta/` returns 404 until this is merged to `main` and deployed), so they ran on `npm run build` and `npm run preview` of this branch, at `/taller-airlines/la-docta/`. On localhost `live.js` would pick `la-docta-local`, so the test sets its existing `window.LIVE_CFG` override to `la-docta`, and fails if any other channel is used. No game file changed for this.
- **The published page still needs one pass after the deploy:** `SITE_URL=https://lucianocastrillo.github.io/taller-airlines/ npx playwright test --config playwright.live.config.ts e2e/laDocta.live.ts`.

| Item | Result |
|---|---|
| Seeing each other move | Pass |
| Chat, and band chat with `/` | Pass |
| Crew (banda): invite and accept | Pass |
| Sharing a drink while seated | Pass |
| Duel: invite, accept, countdown, winner and loser | Pass |
| Wall drawing | Pass |
| One full raid (Los Túneles, Normal), leader and guest | Pass: floors follow the leader, the guest's hits reach the leader, both get the loot and the raid credit |
| Service down: plays solo with no error on screen | Pass |
| Taller Airlines unchanged | Pass: `npm run test`, `typecheck`, `build` and the journeys |

- **No fixes were needed.** No change to the game, `live.js` or `data.js`.
- **The test drives the game through its globals** (`enter`, `Net`, `sit`, `donePaint`, `basic`) and presses the same `data-a` buttons as the windows, so it does not depend on where the 3D puts things on screen. For the raid it gives both players a strong weapon and refills their health, so it takes under two minutes (the flooded tunnel alone holds 60 s) instead of the usual 6 to 12. That checks the connection, not the balance.
- **The test draws on the GPU (`--use-angle=metal`).** On the software renderer of headless Chromium, two pages run the game at about a sixth of its speed, so countdowns and the raid take far longer than real time.
- **Only the public key is in the repo**: `sb_publishable_...` in `live.js`. No secret key appears in it.

## Stage 3: Automatic journeys

Six journeys in `e2e/laDocta.e2e.ts`, run by `npm run test:journey` and so by `npm run check`: create a character, fight, enter a house, sit in a bar, finish floor 1 of Los Túneles, and two players in one raid.

- **Two players meet in the stand-in, not in Supabase.** Both pages use `src/live/standIn.ts`, the same fake Realtime service as the Taller Airlines journeys, so `npm run check` never needs the network and never joins a real channel. The real service stays covered by `npm run test:live` (`e2e/laDocta.live.ts`).
- **No test hooks in the game.** The journeys read its globals by name (`me`, `P`, `T`, `W`, `Net`), press the real keys (E, F, Space, G) and buttons, and click the ground to walk. They only set the player's position next to the door, seat, enemy or El Topo, because walking across the 3D city by keyboard would take minutes.
- **The raids give the player level 5 and a strong weapon**, as the live check does: Los Túneles needs level 5, and floor 1 then takes about 20 s. That checks the floors and the sync, not the balance.
- **Its own Playwright project, `la-docta`, on one worker and at desktop size only.** The Taller Airlines projects ignore the file, so it runs once (about 75 s) while the other workers keep running the Taller Airlines journeys.
- **Requests to other sites are aborted** (its web fonts), so the journeys do not depend on the network. The game falls back to system fonts.
- **On a Mac it draws on the GPU** (`--use-angle=metal`), as in the live check. Elsewhere Chromium uses its software renderer, where the game runs several times slower; that has not been tried, and the raid journeys may need longer timeouts there.
- **A broken door, seat or lift fails its journey**: checked by breaking `useDoor`, `sit` and `towerUp` one by one in a build, then reverted.

## Stage 3: Dodge roll

Shift, or the roll button in the skill bar (`⇧`, also on a phone), rolls about 4 units in 0.36 s. The player is invulnerable for the whole roll, then waits 1.4 s before the next one. The numbers are in `ROLL` in `data.js`, next to `HIT`.

- **Direction:** the way the player is moving (keys, joystick, or walking a clicked path), or straight backwards when standing still. A backward roll keeps the player's facing and flips backwards; a moving one turns to face the way the roll goes.
- **Reuses `me.inv`**, the same invulnerability as the raid revive, so `hurtMe` needed no change. Like the revive, it does not protect in duels: a duel's damage arrives over the network, so the timing would not be fair to the other player.
- **Walls and the edge of the map:** the roll moves in steps of 0.2 with the same `collide` as walking, and stops at the first step that lands on a blocked cell. Leaving the map counts as blocked, and `collide` clamps to the map.
- **The cooldown shows on the button** with the same dark fill as the skills. A roll pressed during the cooldown, or during a dash, a cutscene or death, does nothing; no message, so mashing Shift does not fill the log.
- **Peers see it** through a counter `ro` in the presence, like `at` for attacks. It is odd for a backward roll, so peers flip the right way. A player who just appeared does not roll on screen for an old count.
- **The roll can be used anywhere**, including safe zones and raids, and stands the player up from a seat or a job, as moving does.
- **Three journeys:** a real enemy blow (a melee wind-up set to land on the next frame) hurts a standing player and does nothing during a roll, and Shift is refused until the cooldown ends; a roll toward a thin wall and toward the map's edge stops short; and on a phone-size page the button rolls and the other player sees a backward roll.
