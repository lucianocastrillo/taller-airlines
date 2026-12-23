# Decisions

## Stage 1: Publish

- **Served from `public/`, no build step.** Vite copies `public/la-docta/` into `dist/la-docta/` as is, and the normal `npm run deploy` publishes it at `/taller-airlines/la-docta/`. Its relative paths (`vendor/three.min.js`, `game.js`, ...) work under that subpath, so nothing in the game changed.
- **Only Vitest needed an exclude.** `tsc` already compiles only `src`, `scripts`, `e2e` and the config files, Playwright only looks in `e2e/`, and the repo has no linter. Vitest scans the whole repo, so `vite.config.ts` adds `public/la-docta/**` to its default excludes.
- **The 2 MB limit is untouched.** It measures the first visit to Taller Airlines, which never loads La Docta (about 1 MB, mostly `vendor/three.min.js`).
- **`README.md` and `MENSAJE_PARA_CHIRON.md` are published too**, because everything in `public/` is copied. Neither holds personal data or secrets.
