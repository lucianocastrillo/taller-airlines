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

## Screens and shared pieces

| Address | Screen | File |
| --- | --- | --- |
| `#/entry` (also the default) | Entry | `src/features/entry/EntryScreen.tsx` |
| `#/game` | Game | `src/features/game/GameScreen.tsx` (layout only) |
| `#/staff` | Staff | `src/features/staff/StaffScreen.tsx` |
| `#/pieces` | Sample page with every shared piece | `src/ui/PiecesScreen.tsx` |
| `#/avatars` | Sample page with every avatar choice, uniform and action, and a mix of them | `src/avatar/AvatarsScreen.tsx` |
| `#/room-art` | Sample page with two sample rooms and every piece of room art, in each facing | `src/art/sample/RoomArtScreen.tsx` |

- Each place of the game screen has its own file: the world in `src/engine/World.tsx`, and `TopBar` (compact boarding pass and the way back to the entry), `SidePanel` (Navigator), `BottomBar` (chat and emotes) and `Dialogs` (crew card) in `src/features/game/`. Fill a place by editing only its file, with its styles in a `.module.css` next to it.
- Colors come only from `src/ui/palette.ts`: `palette.laminate.gray.shadow` on the canvas, `var(--laminate-gray-shadow)` in CSS. A test rejects any other color.
- Before drawing anything, read the pixel style rules in `src/ui/pixel-style.md`.
- The shared pieces are in `src/ui/`.
- The boarding pass of the current talent is `<BoardingPass />` in `src/features/boarding-pass/`. It takes no props and updates itself.
- The takeoff is in `src/features/takeoff/`: when it plays in `takeoff.ts`, its scenes and their times in `scenes.ts`, and its sounds, all made by code, in `sound.ts`.
- The avatar is in `src/avatar/`: `drawAvatarImage` for the world (it draws its own drop shadow, so set `ownShadow` on the character), `<AvatarCanvas>` for a panel, and every choice with its art in `wardrobe.ts`. To walk without sliding feet, move it as `walkStep` says.
- The avatar's gestures are the actions `wave`, `thumbs-up` and `dance`. Pass the time since the gesture started: the first two play once and then draw it standing, and `dance` repeats until you pass another action.
- To dress a crew member, set `uniform` in its look to the id of its area: `{ ...look, uniform: 'gate' }`. The uniforms are in `src/avatar/uniforms.ts`, apart from the wardrobe, so a creator that lists the wardrobe never offers them.
- The interface is in [DM Sans](https://github.com/googlefonts/dm-fonts), weights 400 and 500 (`src/ui/fonts/dm-sans-LICENSE.txt`). The game title and the signs in rooms are in [Jersey 10](https://github.com/scfried/soft-type-jersey) (`src/ui/fonts/jersey-10-LICENSE.txt`). Both are under the SIL Open Font License and served from this repo.

## Rooms

A room is data in its own file in `src/rooms/`, with the shape in `src/engine/room.ts`. To add one, copy `src/rooms/sample.ts` (terminal) or `src/rooms/sampleCabin.ts` (plane); a test checks every room in the folder. `src/engine/World.tsx` shows the room of the current area.

- Tile `x` grows toward the bottom right of the screen and `y` toward the bottom left. A tile is 32 x 16 art pixels.
- `floor.tiles` is the only source of where people can walk. Mark the tiles under furniture as blocked (`x`) there too, also under a seat: a route would go through its back. Nobody can step on the crew's tile either.
- `walls` is one sprite with the two thick back walls, plus the windows, decorations and signs that hang on each.
- Each piece of art is a file in `src/art/`, drawn by code with the helpers of `src/engine/sprite.ts`. The engine adds the outline and draws the shadow. A piece with a `drawFront` can have someone on its tiles: they are drawn between the two parts. A test rejects colors outside the palette. For a moving piece, set `animation`: frame 0 is the one shown with reduced motion.
- To draw a new piece, describe it once as boxes with `turned` (`src/engine/turned.ts`), or with `opening` (`src/engine/walls.ts`) for a hole in the wall. Export it from its own file in `src/art/`: the sample page and the tests find it there.
- `runRoom` in `src/engine/runRoom.ts` draws the room and its characters, follows the player with the view, and turns clicks, taps and arrow keys into walks. A character has a tile position, which can be between two tiles, and draws itself from its feet. The engine adds its shadow unless it sets `ownShadow`.

### Furnish an area

Look at every piece, in each facing, at `#/room-art`. Then, in the file of your room in `src/rooms/`:

| Pick | Terminal | Plane |
| --- | --- | --- |
| Walls, in `walls.sprite` | `terminalWalls(8, 8, palette.wall.sea)` | `cabinWalls(8, 8, palette.wall.frost)` |
| Floor, in `floor.draw` | `terminalFloor(palette.floor.mist)` | `cabinFloor(palette.floor.stone)` |
| Window | `terminalWindow` (5 tiles) | `cabinWindow` (1 tile), `cockpitWindow` (6 tiles) |
| Door | `terminalDoor` | `cabinDoor` |

```ts
walls: {
  sprite: terminalWalls(8, 8, palette.wall.sea), // length in tiles along x and y
  // The wall along x goes to the right and takes .SW; the one along y goes to the left and takes .SE.
  alongX: [{ at: 0, sprite: terminalWindow.SW }],
  alongY: [
    { at: 1, sprite: directionSign('Gate', 'plane', 'down').SE },
    { at: 2, sprite: terminalDoor.SE },
  ],
},
furniture: [{ x: 3, y: 5, sprite: counter.SW }], // the facing is where its front looks
```

- **On a wall:** `at` is the first tile it takes, counted from the back corner. Leave a free tile between two signs.
- **Signs:** `areaSign(text, icon)` is the name of an area and `directionSign(text, icon, arrow)` the way to one. The icons are `ticket`, `shield`, `plane`, `crate`, `cup` and `wheel`, and the arrows `left`, `right` and `down`. A sign is as long as its text: 4 tiles for "Gate" with an arrow, 5 for "Check-in". It fits over a door. `airlineSign` is the name of the airline.
- **On the floor:** `seatRow`, `bench`, `armchair`, `counter`, `desk`, `trashBin` and `luggage` have the four facings. `barrier` has `SW` and `SE`. `plant` and `rug` have one, so they go without it: `sprite: plant`. `poster` and `wallLamp` hang on a wall.
- **Size:** a piece starts at its `x`, `y` and grows along x and y. Facing SW or NE it is long along x; facing SE or NW, along y. Mark its tiles with `x` in `floor.tiles`.
- **What only your area has** goes in its own file in `src/art/`. Use a shared piece before drawing another like it.

### Walking

`player` in `src/engine/player.ts` is the avatar of the current talent. Any feature can import it:

```ts
const result = await player.walkTo({ x: 0, y: 6 }) // or walkNextTo, to stop beside a tile
// 'arrived', 'unreachable', or 'replaced' when another walk was asked for before this one ended

const stop = player.onArrive((tile) => {}) // every walk that ends, also those the person starts
```

### Areas and travel

The six areas, with their names and rooms, are listed in `src/engine/areas.ts`. Each room is a placeholder in its own file: furnish it there, and keep its id and its doors.

```
Check-in counter - Security checkpoint - Boarding gate - Galley - Cargo hold
                                                            |
                                                         Cockpit
```

- A door is on a back wall, with `terminalDoor` or `cabinDoor` hung at its tile. The area it leads to needs a door back.
- Walking to a door goes through it. A route to any other tile goes around the doors.
- `src/engine/travel.ts` moves the player: `getArea()`, `travelTo(area)` to jump to the entry of an area, and `subscribe(listener)`. During the transition, clicks, arrow keys and other jumps do nothing.
- The current area is saved in the browser, so a reload returns to its entry.

### Crew

Each area has a crew member, who opens a card about its team. What they say is data in the area's own folder, `src/areas/<area>/crew.ts`, with the shape in `src/crew/crew.ts`: name, look, team, and what we do for you. How to reach the team, and who is on a blocked step, is the same text on every card. The site is public, so every name is invented and no card has a real contact.

- Where they stand and look is the `crew` spot of the room. The uniform of the area is added to the look.
- To add content at the end of the card, set `Extra` to a component without props (rename the file to `crew.tsx` if you write it there, and its import in `src/engine/areas.ts`).
- The card and the icon over the crew member show the current talent's status for that step. The cockpit, which is not a step, shows the flight state in the card and a plane over the crew member.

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
