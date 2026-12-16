# taller-airlines
Taller Airlines: a pixel-art onboarding flight for new Taller talents. Built with Chiron for the Chiron Challenge.

**Play it:** https://lucianocastrillo.github.io/taller-airlines/

It is a static web game: TypeScript, a canvas for the world, and React for panels, forms and tables. There is no server.

## Run it locally

You need Node 24 and npm.

```sh
npm install        # install the dependencies
npm run dev        # start the app at http://localhost:5173/taller-airlines/
npm test           # run the tests
npm run typecheck  # run the type check
npm run build      # produce the production build in dist/
npm run preview    # serve dist/ at http://localhost:4173/taller-airlines/
```

## Publish

After merging, from an up-to-date `main` with no uncommitted changes:

```sh
npm run deploy
```

It runs the tests, the type check and the build, then pushes the built files to the `gh-pages` branch. If a check fails, nothing is pushed.

To see which files would be published without pushing anything, from any branch:

```sh
npm run deploy:dry-run
```

### One-time Pages setting

The first `npm run deploy` creates the `gh-pages` branch. After it, the repository owner opens **Settings → Pages** on GitHub and sets **Source** to **Deploy from a branch**, with branch **gh-pages** and folder **/ (root)**.
