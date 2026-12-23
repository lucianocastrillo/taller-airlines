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
