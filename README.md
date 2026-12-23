# Taller Airlines: Your Onboarding Flight

**Play it:** https://lucianocastrillo.github.io/taller-airlines/

![The check-in counter: a new talent beside the crew member, saying "Ready for my first flight!"](docs/game.png)

A pixel-art game that turns the onboarding of a new Taller talent into a flight. Each area of the airport and the plane is a team that gets something ready before the first day, and the plane takes off when every step is done. It works on a computer and on a phone, with nothing to install.

Built with Chiron for the Chiron Challenge. It is a static web game: TypeScript, a canvas for the world, and React for panels, forms and tables. It has no server of its own: visitors see each other through a public service, and without it the game works the same ([Live connection](#live-connection)).

**All the data is invented:** people, dates, couriers and tracking numbers. What you change is saved only in your browser, and so is the first name you type to play. Other visitors can receive only the profile you play, its avatar, where you are, and gestures or ready-made phrases, never what you type. Please do not enter other people's information.

## Try it

**As a new talent**

1. Press **Start your flight** and type your first name, or pick an invented one with **Use a demo profile**.
2. Build your avatar and get your boarding pass.
3. Enter the airport. Click or tap a tile to walk, or use the arrow keys. To change area, click or tap the glowing sign of a door, or walk through it. The line over the game says where to go next, and the map button beside it opens the **airport map**, which goes to any area.
4. Collect your 5 stamps: click the crew member of each area and win their mini-game of 10 to 15 seconds, with the mouse, a finger or the keyboard. A miss costs nothing: try again. The airport map shows which areas are missing, and talking to the crew of a stamped area shows what their team does for you.
   - **Check-in:** sign the contract and put 3 documents in their slots.
   - **Security:** walk through the scanner only on green.
   - **Boarding gate:** answer the phone 3 times in a row, each call shorter.
   - **Cargo hold:** catch the laptop box on the belt and load it into its container.
   - **Galley:** prepare the mate: yerba, hot water that is not boiling, straw.
5. After the fifth stamp, the plane takes off. It ends with your stamped boarding pass, your time and the best one on this device, ready for a screenshot. **Play again** starts at check-in from 0 stamps to beat it. With the 5 stamps, the captain in the cockpit can repeat the flight with **Take off**. **Preview takeoff** shows the flight at any time, without the pass.
6. While you are connected, **Taller takeoff** starts a takeoff for everyone online, wherever they are, after a countdown of 5 seconds. **Stay here** or Escape leaves you out of it. Anyone can start it, once every 2 minutes for all together, and it changes nothing in anyone's flight.

A stamp is a step that is done. Entering from the entry starts the mission again from zero for that talent, and a reload goes on with it.

Two profiles start today, Tomás Herrera and Camila Sosa: the flight shows "Holding for clearance" until the fifth stamp. If the staff view clears the last step instead, the plane takes off by itself, without the pass.

**As Taller staff (demo)**

1. Follow the small **Staff demo** link at the bottom of the entry. From the game, **Switch profile or role** takes you back there.
2. Change a step of any talent, or the status, courier and tracking number of their laptop.
3. Open the game as that talent with the link under their name. The step is on their boarding pass and on the airport map. Winning the mini-game of the cargo hold delivers the laptop.
4. **Reset demo data** brings back the first data and clears the best time.

## Live together

Everyone who has the game open is in the same airport at the same time.

- **What is shared:** the profile you play and its avatar, the area and tile where you are, your walks, your emotes, the ready-made phrases, and the start of a **Taller takeoff**. Only ids, tiles and times travel, never a text.
- **What is not shared:** what you type. A message typed in the chat bar is only for you, and whoever types their first name is "Visitor" for the others. Stamps, times, mini-games and the changes of the staff view stay in your browser too.
- **Limits:** the free plan allows 200 people connected at once and 100 messages a second, counting each delivered copy: about 12 people walking without stopping, and more when they also stand still. A room draws at most 29 other people.
- **When the service is down, slow or full,** the game goes on alone: the other people, the counter and the Taller takeoff button hide, with no error, and come back by themselves when it answers.
- **To wake it after a pause:** the service pauses after about a week without use. Open the project in the [Supabase dashboard](https://supabase.com/dashboard), press **Restore project** and wait a few minutes. Nothing has to be published again.
- **To turn it off:** set `LIVE` to `false` in `src/live/config.ts` and [publish](#publish).
- **To check it against the real service:** `npm run test:live`. Two visitors do everything together, with the time that each step took to arrive, and then 20 visitors walk and talk in one room for 2 minutes. It takes about 3 minutes and some 30,000 of the 2 million messages of the month, so run it only when the live part changes. It uses the channel `airport-local`, so nobody on the published site sees it.

How it works inside is in [Live connection](#live-connection).

## Fonts and art

- [DM Sans](https://github.com/googlefonts/dm-fonts), weights 400 and 500, for the interface: SIL Open Font License 1.1 (`src/ui/fonts/dm-sans-LICENSE.txt`).
- [Jersey 10](https://github.com/scfried/soft-type-jersey), for the game title and the signs in rooms: SIL Open Font License 1.1 (`src/ui/fonts/jersey-10-LICENSE.txt`).
- The rooms, characters and sounds are original and made by code in this repo. The Taller logo belongs to Taller.

## Run it locally

You need Node 24 and npm.

```sh
npm install        # install the dependencies
npx playwright install --only-shell chromium  # once, the browser for the journeys
npm run dev        # start the app at http://localhost:5173/taller-airlines/
npm test           # run the tests
npm run typecheck  # run the type check
npm run build      # produce the production build in dist/
npm run preview    # serve dist/ at http://localhost:4173/taller-airlines/
npm run test:journey  # play both roles on the build in dist/, at a desktop and a phone size
npm run check      # run the tests, the type check, the build and the journeys
npm run check:fast -- "rolls"  # the type check, the build, the La Docta journeys matching "rolls" and one smoke journey
npm run test:live  # check the live part against the real service, see "Live together"
```

The journeys are in `e2e/`. They need a browser, which you install once: `npx playwright install --only-shell chromium`. Those of one person also run with the live service blocked, 30 seconds late, full and cut in the middle of a walk, and with the live part turned off. To run them on the published site: `SITE_URL=https://lucianocastrillo.github.io/taller-airlines/ npm run test:journey`.

Each run picks its own free ports for the servers of the journeys (`e2e/ports.ts`), so two worktrees can run them at the same time. A work order runs `npm run check:fast -- "<filter>"` with a part of the titles of the La Docta journeys it touches, or a regular expression: it takes under a minute instead of the 15 to 20 of the full check. The full `npm run check` runs once before each publish, and `npm run deploy` runs it by itself.

## Screens and shared pieces

| Address | Screen | File |
| --- | --- | --- |
| `#/entry` (also the default) | Entry | `src/features/entry/EntryScreen.tsx` |
| `#/game` | Game | `src/features/game/GameScreen.tsx` (layout only) |
| `#/staff` | Staff | `src/features/staff/StaffScreen.tsx` |
| `#/pieces` | Sample page with every shared piece | `src/ui/PiecesScreen.tsx` |
| `#/avatars` | Sample page with every avatar choice, uniform and action, and a mix of them | `src/avatar/AvatarsScreen.tsx` |
| `#/room-art` | Sample page with every piece of room art, in each facing | `src/art/sample/RoomArtScreen.tsx` |

- Each place of the game screen has its own file: the world in `src/engine/World.tsx`, and `TopBar` (compact boarding pass and the way back to the entry), `Guide` (where to go next, the people online and the button of `AirportMap`), `BottomBar` (chat and emotes) and `Dialogs` (mission, mini-games, their celebration and crew card) in `src/features/game/`. Fill a place by editing only its file, with its styles in a `.module.css` next to it.
- Colors come only from `src/ui/palette.ts`: `palette.laminate.gray.shadow` on the canvas, `var(--laminate-gray-shadow)` in CSS. A test rejects any other color.
- Before drawing anything, read the pixel style rules in `src/ui/pixel-style.md`.
- The shared pieces are in `src/ui/`.
- The boarding pass of the current talent is `<BoardingPass />` in `src/features/boarding-pass/`. It takes no props and updates itself.
- A stamp is a step with the status `done`. `startMission` in `src/data/talents.ts` sets the five back to pending and starts the clock when a talent enters the airport or plays again, and `finishMission` stops it at the takeoff. The best time is in `src/data/bestTime.ts`, apart from the talents.
- The mini-games are in `src/features/minigames/`: the rules and times of each in `rules.ts`, without chance or screen, what you press in `boards.tsx`, and what the five share in `MiniGame.tsx`. Their drawings are in `src/art/pictures/miniGames.ts`.
- The takeoff is in `src/features/takeoff/`: when it plays in `takeoff.ts`, the one for everyone online with its 2 minutes in `shared.ts`, its scenes and their times in `scenes.ts`, and its sounds, all made by code, in `sound.ts`.
- The avatar is in `src/avatar/`: `drawAvatarImage` for the world (it draws its own drop shadow, so set `ownShadow` on the character), `<AvatarCanvas>` for a panel, and every choice with its art in `wardrobe.ts`. To walk without sliding feet, move it as `walkStep` says.
- The avatar's gestures are the actions `wave`, `thumbs-up` and `dance`. Pass the time since the gesture started: the first two play once and then draw it standing, and `dance` repeats until you pass another action.
- To dress a crew member, set `uniform` in its look to the id of its area: `{ ...look, uniform: 'gate' }`. The uniforms are in `src/avatar/uniforms.ts`, apart from the wardrobe, so a creator that lists the wardrobe never offers them.

## Rooms

A room is data in its own file in `src/rooms/`, with the shape in `src/engine/room.ts`. To add one, copy `src/rooms/checkIn.ts` (terminal) or `src/rooms/galley.ts` (plane); a test checks every room in the folder. `src/engine/World.tsx` shows the room of the current area.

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
furniture: [{ x: 3, y: 5, sprite: desk.SW }], // the facing is where its front looks
```

- **On a wall:** `at` is the first tile it takes, counted from the back corner. Leave a free tile between two signs.
- **Signs:** `areaSign(text, icon)` is the name of an area and `directionSign(text, icon, arrow)` the way to one. The icons are `ticket`, `shield`, `plane`, `crate`, `cup` and `wheel`, and the arrows `left`, `right` and `down`. A sign is as long as its text: 4 tiles for "Gate" with an arrow, 5 for "Check-in". It fits over a door.
- **On the floor:** `seatRow`, `bench`, `desk`, `trashBin` and `luggage` have the four facings. `barrier` has `SW` and `SE`. `plant` and `rug` have one, so they go without it: `sprite: plant`. `poster` and `wallLamp` hang on a wall.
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

The six areas, with their names and rooms, are listed in `src/engine/areas.ts`. Each room is in its own file: furnish it there, and keep its id and its doors.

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

Each area has a crew member, who starts the mini-game of the area or, once it is stamped, opens a card about its team. What they say is data in the area's own folder, `src/areas/<area>/crew.ts`, with the shape in `src/crew/crew.ts`: name, look, team, and what we do for you. How to reach the team, and who is on a blocked step, is the same text on every card. The site is public, so every name is invented and no card has a real contact.

- Where they stand and look is the `crew` spot of the room. The uniform of the area is added to the look.
- To add content at the end of the card, set `Extra` to a component without props (rename the file to `crew.tsx` if you write it there, and its import in `src/engine/areas.ts`).
- The card and the icon over the crew member show the current talent's status for that step. The cockpit, which is not a step, shows the flight state in the card and a plane over the crew member.

## Live connection

While someone is in the game, `src/live/` tells the other visitors who and where they are. It uses [Supabase Realtime](https://supabase.com/docs/guides/realtime), only Presence and Broadcast, with no database tables. It opens after the room is on screen and closes on leaving the game. The entry and the staff view do not connect.

- **If it fails, nobody notices:** the other people, the counter and the numbers of the airport map hide, the rest goes on, and the game tries again by itself with longer and longer waits.
- **To turn it off,** set `LIVE` to `false` in `src/live/config.ts`. The game never connects.
- **The key in that file is public.** It is the publishable key of the project, made to be in the browser. No other key is needed: never add one. Anyone can send anything with it, so `contract.ts` checks all that arrives and ignores the rest.
- **Channels:** only the published site uses `airport`. Any other copy, such as `npm run dev`, uses `airport-local`.
- **Limits of the free plan:** 200 connections at once, 100 messages a second counting each delivered copy, 20 presence messages a second, and 2 million messages a month. Each visitor sends at most 2 messages a second on average.
- **It pauses after about a week without use.** The game is then played alone until someone restores the project in the Supabase dashboard.

Features use only `src/live/live.ts`, never the service:

```ts
getOnline() // everyone in the game, this visitor included (myId), or null while not connected
const stop = subscribe(() => {}) // when getOnline() changes

send('emote', { emote: 'wave', area: getArea() }) // also 'walk', 'phrase' and 'takeoff'; without a connection, or after too many in a row, it does nothing and returns false
const stopListening = listen('emote', (from, { emote }) => {})
```

`src/live/people.ts` keeps the other people of the room, at most 29, and moves them. A walk travels once, as its destination, and nobody is in the way of anybody. Whoever typed their name is "Visitor" for the others: only the id `visitor` travels. To put something over someone:

```ts
getPeople() // those drawn in the room, with their id and name
headOf(id) // the top of their head, in CSS pixels from the corner of the world; ask on every frame
```

The kinds of message and what each carries are in `contract.ts`. A new field goes there, with its check. The text of each ready-made phrase is there too, in `PHRASES`: change it and it changes everywhere, because only its id travels. No text that someone typed may travel.

Except for `npm run test:live`, the tests never reach the service: `standIn.ts` takes its place and joins several games with each other, in the unit tests and in the journeys, also on the published site.

## Publish

After merging, from an up-to-date `main` with no uncommitted changes:

```sh
npm run deploy
```

It runs `npm run check`, which includes the journeys and takes about 12 minutes, then pushes the built files to the `gh-pages` branch. If a check fails, nothing is pushed. If the browser for the journeys is missing, it stops at the start and shows the command that installs it.

To see which files would be published without pushing anything, from any branch:

```sh
npm run deploy:dry-run
```

### One-time Pages setting

The first `npm run deploy` creates the `gh-pages` branch. After it, the repository owner opens **Settings → Pages** on GitHub and sets **Source** to **Deploy from a branch**, with branch **gh-pages** and folder **/ (root)**.
