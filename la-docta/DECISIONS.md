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

## Stage 3: Readable enemy attacks and new behaviours

Every enemy attack now winds up before it lands: a red mark on the ground shows where it will hit, and a red `!` over the enemy shows who is about to hit. The times are in `TELL` in `data.js`, the new behaviours in `LEAP`, `CHARGE` and `COVER` next to it.

- **The cue is the honest hit area.** Melee: a disc of the real reach around the enemy (0.5 s). Shots: a circle where the player stood when the soldier aimed; the shot flies to that spot and hurts only who is still there (0.6 s plus the flight), so stepping aside also works. Dog: a circle where it will land (0.55 s crouch plus a 0.4 s jump). Motorbike: the strip of road it will run over (0.75 s). Bosses keep their existing 1.15 s red circle and now get the `!` too.
- **Works at Low on a phone.** The marks are flat unlit meshes and the `!` is drawn on the 2D overlay, so no quality setting turns them off. When the enemy is off screen, as a charging motorbike often is on a phone held upright, the `!` sits at the edge of the screen on its side.
- **The roll is the answer.** A roll just before the blow lands always avoids it (invulnerable for 0.36 s). Against the motorbike, roll sideways out of the strip: it is faster than a roll, so rolling straight back along its line gets you run over after the roll ends.
- **Shields break by count:** `shield` in `MOBS` is how many front hits the shield takes (Infantería 6, El Muro 14). Those hits do no damage and show `Bloqueo`; the last one breaks it (`¡Escudo roto!`, the shield disappears) and deals its damage, and later hits deal full damage. Area skills, hits from behind and hits on a stunned enemy go through without counting, as before. A respawned enemy gets a new shield. In a raid each player counts their own hits on El Muro, so the shield breaks on each screen separately.
- **Dogs leap** from 2.5 to 6.5 units at where the player was, and bite normally up close. **Motorbikes charge** 13 units in a fixed straight line from 4 to 11 units away, stop at walls and safe zones, and hit once per charge; they no longer sprint toward the player. **Soldiers take cover** after each shot: they walk to a spot within 4.5 units that the player cannot see, or crouch where they are if there is none, stay 2 to 3.5 s taking 30 % damage (`Cubierto`), then come out to shoot again.
- **Raids:** raid enemies get the same melee disc, `!` and aimed-spot shots, synced by the attack counter they already send. The leap, the charge and the cover are street-only for now: in a raid the leader moves every enemy and sends positions, and these moves would need new fields in that message.
- **Four journeys:** on a phone at Low, for an inspector, a dog, a motorbike and a soldier, the cue shows before any damage, standing still gets hit, and a roll on the phone button just before the hit takes none; the dog lands where the player was and the motorbike stays on its line; the shield takes exactly `MOBS.infante.shield` hits; and the soldier crouches in cover after a shot, takes less damage there, and comes out to shoot again.

## Stage 3: New skills, upgrades and balance

Every class has five skills: the last two are learned at levels 12 and 20. Every skill has two upgrades (`u` in `CLASSES` in `data.js`); each upgrade only changes the skill's numbers (`x`), and `skill(i)` in `game.js` merges the chosen one in.

- **Keys Z and X** for the two new skills: 4, 5 and 6 are already the criollito, the mate and the vicio. The bar shows them in order 1, 2, 3, Z, X; on a phone the bar gets a fourth row, so the "Hablar con" prompt moved up (`#act` at 296 px).
- **The upgrade is picked in the Personaje window**, under Habilidades, once the skill is learned (locked ones show both upgrades greyed out). It can be changed any time, for free: it is a choice, not a reward, so there is nothing to undo.
- **Saved as `P.up`** (skill index → 0 or 1). A skill with no choice works as it comes. Old saves get `P.up={}` on load and see the new skills as soon as their level allows, with no migration.
- **New skills reuse the existing skill kinds** (aoe, dash, bomb, zone, buff, hit), so the only new game code is the `stun` option passed to more of them.
- **Enemy numbers are in `ENEMY` in `data.js`**: health 30 + 22·lv + 1.6·lv² (was 30 + 17·lv + 1.08·lv²), damage 5 + 5.2·lv (was 5 + 2.1·lv), still times each type's `hp` and `dm`. With the old numbers a level 10 player won against 4 enemies just by standing and hitting.
- **Skater got less from Calle**: attack speed +0.5 % per point (was 0.8 %) and crit +0.3 % (was 0.4 %). With only the enemy change, a standing Skater still won about one fight in four.
- **The balance check is a journey** (`e2e/laDocta.e2e.ts`, one per class): level 10, +45 in the class's main stat, common level 10 gear in every slot, the class weapon, no items. Four level 10 Nueva Córdoba enemies (urbano, jujeño, sureño, cordobés) 6 units away, in open ground. "Playing well" rolls away from a wind-up about to land, otherwise steps back, and uses every skill that reaches; "standing still" only basic-attacks. With `--repeat-each 3` all four classes won playing well (93–100 % health left, 7–13 s) and lost standing still (2–4 enemies left, 6–9 s). A bot that missed every third roll still won every time (89–100 % health left).
- **Levelling is not faster**: `need()` and the experience per kill are unchanged, every enemy has more health at every level (×1.1 at level 1, ×1.33 at 10, ×1.38 at 20), and the Skater kills slower.
- **Raids are harder too**: raid enemies come from the same `mkMob`, so they have more health and hit harder. Not retuned here; that belongs to the raid stage.

## Stage 4: Quality, shadows, bloom and weather

Every heavy effect lives in `fx.js` and depends on the existing quality option (`OPT.q`: Baja, Media, Alta, in Opciones, saved in `localStorage['docta.opt']`). Default is still Media on touch screens and Alta elsewhere.

- **Baja is the old look**: no shadows, no post-processing, no rain; the scene is drawn straight to the screen as before. Only the screen resolution changes between levels, as before (1, 1.5, 2).
- **Media**: moon shadows (1024 map, covering ±22 units around what the camera looks at, so a small map is enough), bloom, rain and wet asphalt. **Alta**: a 2048 map over ±34, and ambient occlusion.
- **Bloom only on neon and lamps**: the `glow`, `sign` and `sign2` materials write alpha 0 to the frame, and the bright pass keeps only those pixels. Bright characters and white caps under a lamp do not glow. A new neon material has to be added to that list in `fx.js`.
- **Ambient occlusion is cartoon, not realistic**: four sample pairs on the depth buffer, cut into three bands and tinted purple, so it reads as a soft second outline at contact points. It compares 1/depth, which is flat on a flat floor, so the tilted street does not darken at the edges. The dark edge around the screen is the existing `#haze` vignette.
- **Lights are rebalanced when shadows are on** (sky 1.75 → 1.3, moon 1.5 → 2.3), otherwise the shadows were barely visible. Night, sodium orange and spray teal stay as they were.
- **Rain on one night in three**, picked from the date, so everybody online sees the same weather. It is 1400 lines moved in the vertex shader around the camera; the CPU moves nothing. The road gets darker and shinier, and each lamp gets a striped reflection streak toward the camera, like in a comic. The chat says "Está garuando finito, culiado. El asfalto está como jabón." once.
- **No rain indoors or in raids** (`me.room` or `T`).
- **Outlines are untouched**: the outline meshes do not cast shadows and are drawn before the post-processing like everything else.
- **Before screenshots** of six places at Alta, taken before any change, are in `docs/*-before.png`, and the same six at Alta after the change, on a dry night, in `docs/*-after.png` (`scripts/laDoctaShots.ts`).
- **Frames per second** (`scripts/laDoctaFps.ts`, Plaza San Martín on a rainy night, 10 s each): 60 fps on every run (the screen's limit), with the slowest 1 % also at 60. Without the limit (`UNCAPPED=1`): laptop 1440×900 Retina, Alta 225 fps (1 % low 169), Media 368. Phone 412×915 at ×2.625, touch, CPU 4× slower, Baja 413 fps (1 % low 200), Media 306. Measured on an Apple M2 Pro in Chromium. The phone is emulated: the CPU is slowed down but the GPU is not, so the phone numbers are an estimate. The room left (×3.7 over 60 on Alta, ×13 over 30 on Baja) is what makes us expect a common laptop and a mid-range phone to hold their targets.
- **Two journeys**: switching quality in Opciones turns shadows, the shadow size, rain and occlusion on and off, and it is still Baja after a reload; and the rain stops inside a house and comes back on the street.

## Stage 4: Better characters

Characters, enemies and other players are all built by `humanGeo` in `actors.js`, so they all get the same improvements.

- **Detail depends on the quality option** (`OPT.q`). Baja keeps the old shapes. Media adds fingers (palm, four closed fingers and a thumb), ball joints at shoulders and hips so arms and legs turn smoothly with no gap, and folds in the baggy hoodie, sleeves and pants. Alta also uses rounder shapes. Each character swaps to the matching shape as soon as the quality changes, with no reload. Mob shapes are still shared through `geoCache`, now once per kind and quality.
- **Five faces**: calma (standing), bronca (hitting or spinning), dolor (hit, stunned or down, held 0.6 s so it can be seen), risa (dancing, laughing, waving or making a toast) and guiño (eyebrows only, during the level-up close-up, which keeps its own smile and grills). Eyebrows and mouth are one small extra mesh per character that changes shape. It has no outline and costs one draw call, so the faces also show at Baja.
- **Every slot shows on the body, with its shape and not only its color** (`GLOOK` in `data.js`). Gorra: plana keeps the visor direction chosen when creating the character, piluso is a bucket hat, gorro de lana is a beanie. Buzo: XXL is the hoodie, campera inflada is a puffer jacket, remera larga is a long T-shirt with bare forearms. Pantalón: ancho, jogging (narrow, cuffed, side stripe) and bermuda cargo (bare shins, socks, big pockets). Zapatillas: gordas, botas de obra and zapas de skate. Cadena: gruesa, medallón and dije. On top of that, each piece you wear carries a small detail in its quality color (cap badge, chest patch, thigh patch, shoe stripe), so even an item with the default shape changes how the character looks. Weapon and wings were already visible.
- **No cadena equipped means no chain.** Until now everyone wore a gold chain by default, so equipping one barely showed. NPCs and gang members keep their chains.
- **Online**: the new look fields (`top`, `legs`, `feet`, `pend`, `hq`, `tq`, `lq`, `fq`) travel in the same `l` as the colors and are checked against fixed lists. A player on an older version is still drawn as before.
- **Old saves** need nothing: the look comes from the items already saved (`b` is the same item name as always).
- **Frames per second** (`scripts/laDoctaFps.ts`, same spot and rainy night): 60 fps capped on every run. Uncapped: laptop Alta 208 fps (1 % low 147, was 225), Media 357 (was 368), phone at Baja with the CPU 4× slower 401 fps (1 % low 196, was 413), phone at Media 271 (was 306). Measured on the same machine and with the same caveat as the previous stage (emulated phone).
- **Four journeys**: more detail at Media than at Baja and more again at Alta, drawn on screen, plus the four faces in play; equipping each slot through the Mochila changes the body, and another player sees the same body; enemies switch to the detailed body and have faces; a save with old gear loads and wears it.

## Stage 4: Better city

- **Varied facades from a position hash, not the city seed.** Each building picks its facade (centro, art deco, colonial with green shutters, modern with window strips, brick, stone) from a hash of where it stands (`HSH` in `world.js`). The awnings, balconies, AC units, cables, posters and litter use that hash too. `RND` is not touched, so the streets, NPCs, cars and journey positions stay where they were.
- **The heavy details only show from Media up.** Awnings, balconies, AC units, cables between buildings across the street (some with sneakers hanging) and litter are built into their own merged meshes (`W.det`, buckets with a `d|` key), and `FX.apply()` hides them at Baja. The facade textures, posters, name signs and landmark shapes cost nothing extra, so they show at every quality. Posters are 8 invented Spanish posters, with no brands, and none go over a painted wall.
- **Four recognisable places, all invented art, each with a name sign** (`LANDMARKS` in `data.js`):
  - The **Catedral** has a pediment, an arched portal with columns, a belfry with lit bells, and the Cabildo arcade next to it.
  - The **Paseo del Buen Pastor** has the pink chapel tower with its spire, a lit rose window and arched windows. Nine jets in the fountain rise and fall and change colour.
  - **La Cañada** has stone parapets and an arched stone bridge in the middle of each block. The bridge is a real way across: the channel's solids are split there.
  - **Parque Sarmiento** has an entrance gate on the stairs and swan boats on the lake.
- **How players learn the names.** A banner shows on arrival at the Catedral and the Buen Pastor (La Cañada and the Parque are zones, so they already had one). All four have a yellow star on the map.
- **Street life is decoration: it never collides** (`life.js`).
  - Cars, pedestrians and stray dogs are instanced meshes with toon shading and the same outline as the characters. Each kind costs a few draw calls, however many there are.
  - They follow loops around blocks. A loop is only used if a check against the city's solids shows it is clear (cars on the road, people and dogs on the sidewalk).
  - They add no solids and do not touch the grid, so they can never block a player or break a path.
  - A car stops while a player (you or another player online) is in front of it. Two cars on the same loop keep their distance. Pedestrians and dogs turn back when they bump into a player. Dogs stop to sniff now and then.
  - Only the blocks up to 3 away from the player have life. Anyone further away moves to a block nearby. Life is hidden in raids.
- **How much life depends on the quality**: cars, people and dogs are 6/10/3 at Baja, 14/24/7 at Media and 20/36/10 at Alta. At Baja that is all the extra cost, and the phone stays well above 30 fps.
- **The after screenshots** in `docs/*-after.png` now show this stage's city, at Alta on a dry night, from the same six places and with the same script as the before shots. They replace the after shots from the lighting stage, so before and after now compare the city before all of stage 4 with the city after it.
- **Frames per second** (`scripts/laDoctaFps.ts`, same spot and rainy night): capped, every run holds 60 fps, with the slowest 1 % also at 60. Uncapped:

  | Run | Now | Before this stage |
  | --- | --- | --- |
  | Laptop, Alta | 204 fps (1 % low 145) | 208 |
  | Laptop, Media | 341 fps | 357 |
  | Phone, Baja, CPU 4× slower | 343 fps (1 % low 175) | 401 |
  | Phone, Media | 226 fps | 271 |

  That is 60 confirmed on Alta and well over 30 on Baja. Same machine, and the same caveat as before: the phone is emulated.
- **Three journeys**:
  - The four places are named, the Catedral and the Buen Pastor show their banner on arrival, the jets move, and the facade details are hidden at Baja and shown at Media.
  - Street life is lighter at Baja and moves. A car waits for a player in front of it and the player is not pushed. A player walks straight through a pedestrian. The solids and the collision grid stay the same.
  - A player crosses La Cañada over its bridge.

## Stage 5: Three-phase bosses and an enormous El Fisura Mayor

Every raid boss (El Entrenador, El Muro, El Patrón, El Sereno, La Pelada, Los Mellizos and El Fisura Mayor) has three phases, in `FASES` in `data.js`: a name, what it does, and a mechanic. Each phase changes what the boss does, not its health.

- **Phases by health:** phase 2 starts at 2/3 of its health and phase 3 at 1/3. The phase never goes back, even if the boss heals. For Los Mellizos the phase is their combined health, so killing one first moves both on.
- **Eight mechanics in `bossAct` (`raid.js`)**, with three different ones for each boss: `golpe` (a blast where each player stands), `linea` (blasts in a line ahead), `anillo` (one big blast around the boss: get away), `gas` (gas under each player), `lluvia` (blasts all over the floor), `jauria` (calls the floor's reinforcements), `carga` (a line of blasts up to one player, and the boss runs it) and `salto` (a blast next to one player, and the boss lands there). Phase 1 is close to what each boss did before. The old roof and crypt rule, the same blast with more rings as health dropped, is gone.
- **Everything that hurts goes through `aoe`**, as before, so the other players see the same marks. The list sent to them now keeps the last 24 marks, up from 9, because a charge or a rain makes up to 12 at once.
- **The phase is shared:** the host sends it as the third value of `st`, next to the HUD text, and every player shows the change on their own screen. At a phase change everyone sees a banner with the phase's name and what it does, the boss stops for 1.4 s, shouts, and gets a yellow ring, a burst of particles, a boom and a shake (if shake is on). The raid HUD shows "Fase N de 3" all the time.
- **El Fisura Mayor is drawn at 5 times the size of a player (was 3).** He measures about 13 units, 4.8 to 5.6 times a player depending on the quality's body shapes. His body radius (`rad`) is 2.2, so players hit his legs and do not stand inside him. His melee reach went from 4.2 to 4.6 to match his size. His name goes over his head (`tall`).
- **The size is the same at every quality,** so every player fights the same boss. What depends on the quality is how much he shakes the floor. Each step within 24 units shakes the camera, more the closer you are (if shake is on), at every quality. Each step also raises dust: none at Baja, 8 particles at Media and 16 at Alta. The phase-change burst is 12, 30 or 50 particles. At Baja he costs nothing more than before: the same body, one actor, no new meshes.
- **The camera pulls back 30 % while he is alive**, so he fits on the screen, on a phone too.
- **Levelling and saves are untouched:** experience, loot and boss health are the same, and nothing new is saved.
- **Three journeys:**
  - Every boss of the three raids has three phases. Each phase's mechanic leaves something different on the floor. In play, El Fisura Mayor's stomp, gas and charge follow his health, and a phase never goes back.
  - El Fisura Mayor is more than 4 times a player at Baja, Media and Alta, the camera pulls back, and his name is above his head.
  - Two players in a band see the same phase: the guest gets each change less than 2 s after the host, with the same banner and HUD.

## Batch 2, part 0: The street-fight journey was unstable

The journey "a player fights a gang member in the street and wins experience" failed about 1 run in 5, on old code too.

- **Cause: the foe was never alone.** Every level-1 enemy stands in a pack: the plaza spawns inspectors in threes, and those spots overlap the zone's own spawns, so the chosen foe had 2 to 6 others of level 1 or 2 within 9 steps (at the start no level-1 enemy had nobody within 12 steps, in any run). Every enemy within 6 steps of the player joins in, and Space picks the enemy nearest the player, often not the chosen one. A level-1 player then went from about 170 health to 0 in 3 seconds, came back in a safe zone more than 20 steps away, the pack went home, and the 30 seconds ran out. Runs passed when the pack was small. Logged run by run: both failures out of 10 were this. None were a foe that does not attack back or flees, a dodge, a critical hit, or the 1 second loop.
- **The fix is in the journey, not in the game.** The journey is a one-on-one fight, so before it starts it moves the foe and its home to open street (not blocked, not a safe zone) with no living enemy within 15 steps, and puts the player 2 steps from it as before. The player still presses Space, walks up and trades hits. A pack that kills a new player near the plaza is how the game plays, so its balance was not changed.
- **Result:** 20 runs in a row passed, each in about 27 s. Before the fix, passing runs took 27 to 60 s. No retry or skip was added.

## Batch 2, part 0: Own test ports and a fast check

- **Free ports per run.** `e2e/ports.ts` asks the system for three free ports (the build, the build with the switch off, and the live check) instead of the fixed 4174, 4175 and 4176, so two worktrees run journeys at the same time. The runner picks them once and puts them in `JOURNEY_PORTS`: Playwright's workers load the config again and would otherwise pick other ports than the servers use.
- **A fast check per work order:** `npm run check:fast -- "<filter>"` runs the type check, the build, the La Docta journeys whose title matches the filter, and one short Taller Airlines journey as a smoke test ("a talent makes an avatar, visits the six areas..."). With the filter "rolls" it took about 30 s, also with two worktrees running it at once.
- **The full check is only for publishing.** `npm run check` covers the same as before, and `npm run deploy` still runs it, so nothing is published without it. Later work orders run the fast check, and the full one only before a publish.

## Batch 2: City buildings with attitude and neighbourhood variety

- **Each neighbourhood has its own mix (`STY` in world.js):** chances and kinds of awnings, balconies (glass, iron with plants, laundry, plain rail), air conditioners, neon blade signs, murals, roof water tanks, cables and lit shop windows. Centro is busy and blue, Nueva Córdoba is glass and neon, Alberdi and San Vicente are low with laundry, murals and many cables. All signs and murals are original; there are no brands.
- **Murals and neon blades are always built, at every quality,** because they carry the neighbourhood's look and cost one quad each. Everything else is a facade detail (`DET`): it is hidden at Baja and merged into the same per-sector meshes. Nothing new is solid, and nothing sticks out more than about 1 step, above head height. Shop windows replace a poster only where there is no paintable wall.
- **Measured** with laDoctaFps.ts on a laptop: Alta 60 fps (1% low 60), Media 60, phone Baja 60, phone Media 60. The shot script gained five street corners, one per neighbourhood, so the shots show ordinary blocks.


## Stage 5: Cooperative raid mechanics with a solo version

Three mechanics that need two players, each with a version one player can finish. The switches and the garrafa are floor data in `RAIDS` (`raid.js`): `sw` is two switch spots and `carry` is where the garrafa starts and where the pump is.

- **Two switches at once** on Tramo 2 (Los Túneles), Piso 3 (La Torre) and Nave 3 (El Galpón). When the floor is clean, the lift stays shut until both switches are down at the same time. A switch is down while a player stands on it and for 1 s after. **Solo:** it stays down for 10 s, long enough to run to the other one. The switches are far apart, so one player can never hold both.
- **Carrying the garrafa to the pump** on Tramo 3, Piso 5 and Nave 4. E picks it up or puts it down. Whoever holds it walks at 60 % speed and lets go when more than 2.6 units away from it. **With a band**, it only moves when two players hold it, and it goes to the middle point between them. **Solo:** one player lifts it alone. When it is within 1.6 of the pump, it locks in place and the lift opens.
- **"Solo" means only one player is up on the floor**, not only one player in the raid. If a friend is down or on another floor, the solo rule applies.
- **Lifting a fallen friend**, on every raid floor. With a band, a fallen player stays down for 15 s with a countdown. A friend next to them holds "Levantar a ..." for 2 s, and they get up on the spot at half health. **Lives are now spent when the time runs out, not when a player falls.** If nobody comes, the player goes back to the lift and the band has one life less, as before. **Solo:** once per floor, E (or the "Levantarte solo" button, which also works on a phone) gets them up on the spot after 4 s. The second time on the same floor, they go back by the lift.
- **The host owns the state:** the switches, the garrafa's position, whether it is up, and whether the mechanic is solved all travel as a fourth value of `st`, next to the HUD text and the phase. Guests only send two small things in their own presence: `ca` (I am holding it) and `rv` (I lifted this player, with a timestamp so it counts once; it expires after 10 s). Lifting a friend is the only thing that goes from player to player, because the fallen player is the one who gets up.
- **No new messages:** everything rides on the presence each player already sends, spaced by `every()` in `live.js`. With two players in a raid carrying the garrafa, the journey measures about 13 messages a second counting each copy, well inside the free plan's 100.
- **Art:** the switches are red plates that turn spray teal, the pump is a teal plate, and the garrafa is orange and is carried overhead so it shows above the carriers. They are toon meshes with the same outline as the characters: four or five small meshes per floor, the same at every quality, so Baja costs nothing that matters.
- **Levelling and saves are untouched:** experience and loot are the same, and nothing new is saved. Players on an older version are drawn as before. They simply never send `ca` or `rv`.
- **Four journeys:** two players open the switches together and carry the garrafa between them to the pump; a friend lifts a fallen player in time, and a life is lost when nobody comes; a solo player finishes both floors with the held switch and the solo garrafa, and gets up alone once per floor; two players in a raid stay under 100 messages a second.

## Stage 6: Exclusive raid gear sets with 2 and 4 piece bonuses

One set per raid, in `SETS` in `data.js`. Each set has six pieces (weapon, cap, top, trousers, trainers and chain), a colour, a 2 piece bonus and a 4 piece bonus.

| Raid | Set | Colour | 2 pieces | 4 pieces |
|---|---|---|---|---|
| La Torre | La pilcha del Capanga | yellow | +15% defence | +12% damage and +10% health |
| Los Túneles | La pilcha del Sereno | teal | +10% speed | +8% crit and +15% flow |
| El Galpón | La pilcha re fisura | magenta | +12% hits per second | +15% damage and +6% speed |

- **Only the raid drops its set.** `mkGear(lv,q,set)` makes a set piece when it gets a raid key. Each floor's reward (`towerLoot`) and every raid enemy's drop (`killMob`, which only uses mobs with `rd`) pass `T.rk`. The street never passes a raid key, so it never drops a set piece. A guest in a band kills raid mobs through the same `killMob`, so guests get the same set.
- **A set piece is a normal item with one more field, `set`.** Its base (`b`) is one of the existing bases, so `GLOOK` and `WTYPE` give it a body shape and a weapon. Its colour (`c`) is the set's colour, so a full set is visible on the character and other players see it, with no new models. Level, quality and upgrades work as for any item.
- **The old final reward name ("Bate de La Torre") is gone.** The final reward is now a set piece with its own name. It still comes at +2, or +3 on Pesada.
- **The bonus is a percentage on top of everything else**, applied at the end of `calc()`: health and flow are rounded, and crit is added. Two sets of 2 pieces each give both 2 piece bonuses. With six slots, at most one 4 piece bonus can be active at a time.
- **The item window shows it** under the item's stats: the set name, how many pieces are worn ("tenés 3 de 6 puestas") and both bonuses. A bonus that is active is shown in bold, one that is not is faded.
- **Levelling is untouched.** Experience is the same. The bonuses only make gear stronger, the same way a better quality does.
- **Old saves keep working.** Items saved before this have no `set`. They load, are worn and count for nothing. Nothing new is saved, and the save key is still `docta.v1`.
- **The quality option is untouched.** Nothing new is drawn: only the colour of existing pieces changes, so Baja costs the same.
- **Adding a raid:** a new key in `RAIDS` needs its own entry in `SETS`, or its loot will be generic gear.
- **Three journeys:** each raid drops only its own set and the street drops none; wearing 1 to 4 pieces gives the stated ratios, the character wears the set colour, and the item window marks the active bonuses; a character saved before the sets loads with its gear and opens its backpack.

## Stage 5: New raid, El Hospital Abandonado in Alta Córdoba

A fourth raid, all invented: a hospital in Alta Córdoba that closed thirty years ago, where the night shift never went home. It is the key `hospital` in `RAIDS` (`raid.js`), its set in `SETS`, its boss in `MOBS` and `FASES`, and Doña Coca in `NPCS` (`data.js`).

- **Doña Coca starts it**, on the sidewalk near the Alta Córdoba bus stop (`-41.5, -138`). She is a normal raid NPC (`id:'raid'`, `rk:'hospital'`), so she gets the usual raid window, the dot on the map, and the street enemies keep 17 units away from her. No new building: the other raids have none either.
- **Five floors**, using what the earlier stages built, with nothing new in the raid engine:

  | Floor | What it asks | Mechanic |
  |---|---|---|
  | Planta baja: La guardia | Three waves | none |
  | Piso 1: Rayos | Two waves, then both switches | `sw`: two at once, solo held for 10 s |
  | Piso 2: Terapia intensiva | Hold 75 s, then the garrafa to the generator | `carry`: between two, solo alone |
  | Piso 3: La morgue | Three waves in formol gas | `gas` |
  | Azotea: La Jefa de Guardia | One wave, then the boss on the helipad (`roof`) | boss with three phases |

  Lifting a fallen friend, and getting up alone once per floor, work on every floor as in the other raids. The switch and garrafa spots and the props copy Los Túneles' floors, which are already checked to be reachable.
- **La Jefa de Guardia** has three phases, each a different mechanic from `bossAct`: *La ronda de las tres* (`linea`: she pushes the stretcher in a line), *Código azul* (`jauria`: she calls the ward) and *Apagón* (`salto`: she appears next to you). Health 10 and damage 1.5, between El Patrón and El Fisura Mayor.
- **Three new enemies**, plain toon bodies from `mobLook` with outlines and no new models: the Enfermera de guardia (slows on hit, `acta` in hand, surgical mask, ghostly), the Camillero sin franco (`charge`, sturdier) and the Paciente que se escapó (fast and weak). They are not gangs (`band` is unset), so they do not count for "Guerra de bandas". They are added at the end of `MOBS`, so the index each enemy has on the wire (`MK`) does not change for players on an older version.
- **Its own set, La pilcha de la guardia**, in surgical green `#3f9a55`: 2 pieces +15% health, 4 pieces +10% defence and +6% crit. Each piece uses an existing base (`Tabla`, `Gorro de lana`, `Remera larga`, `Jogging caído`, `Zapas de skate`, `Dije de barrio`), so it is drawn with the bodies we already have. The floor rewards, the boss and the raid enemies drop only this set, through the same `T.rk` as the other raids.
- **Level 14 and up**, enemies at the band's average level +1 (`min:14`, `lv0:1`), between El Galpón (16) and La Torre (8). Alta Córdoba's street is level 18 to 25, so whoever gets there can enter.
- **Length, Normal: 12 to 20 minutes, as the raid window says.** Measured in a one-off run (not part of `npm run check`): one character with ordinary gear of its level (one "De marca" +2 piece per slot), fighting by itself with F, solving the switches and garrafa straight away, with its health refilled whenever it fell under 35%. It took **10.1 minutes at level 16** (floors 91, 80, 122, 130 and 179 s) and **12.0 minutes at level 22**. A real player also walks, reads, dodges, drinks and sometimes falls, so that is the floor, not the usual time. Two players make the enemies 70% tougher and share the work, as in the other raids.
- **The quality option is untouched.** The new floors use the same floor, wall and prop builders as the others, and the new enemies are ordinary actors, so Baja costs the same as any raid.
- **Levelling and saves are untouched.** Experience per floor and per kill follows the same formulas as every raid. Nothing new is saved. `P.raids` counts it like the others, and a save from before simply has no hospital pieces. The raid's index in presence (`i[6]`) is 3, appended after the other three.
- **Spanish with Córdoba slang** for everything the player reads ("¿Sacó turno, corazón?", "¿Quién pidió traslado, culiado?", "Treinta años sin franco, mirá"), funny and never mean.
- **Two journeys**: a solo player talks to Doña Coca in Alta Córdoba, enters, clears all five floors with the held switch and the solo garrafa, sees the three phases of La Jefa de Guardia, gets only hospital pieces and goes home with the raid counted; and two players in a band do the whole raid together, with both switches at once and the garrafa between them, and both go home with it counted. The existing journeys now also check the new boss's phases and the new set.
- **The ultimate is skill index 10** (level 15, `k:'ult'`, 75 s cooldown), so `P.up` and `P.bar` keep pointing at the same skills. Wind-up, graffiti, sound, knockback and marks live in `skills.js` (`SKX`); `game.js` only calls it.
- **Each skill is recognised by its ground graffiti** (`SHP[i]`) in its class colour. Baja drops the spray and most particles; shake only with `OPT.shake`.
- **Combos**: `mk` leaves a 5 s mark (a zone marks whoever stands in it), `pay` cashes it once for +60–70%. Without the combo a skill hits as before, so levelling is not faster.
- **Network**: the ultimate travels as a counter (`ul`) and raid marks as up to 6 `[id,mark]` pairs (`mk`) inside the presence already sent; no new messages.
- **Left**: no journey with two players sharing marks inside a raid (the local combo and a friend seeing the ultimate are covered).

## Stage 5: New raid, El Estadio Olvidado in Alberdi

- **Fictional stadium in Alberdi taken by El Coronel's troops.** `estadio` in `RAIDS`, set and enemies at the end of `MOBS`, boss in `FASES`, El Utilero Ramón (`id:'raid'`, `rk:'estadio'`) at `-145, -26` beside La cancha. Five floors reuse the hospital's layout and mechanics: waves, light towers (`sw`), garrafa (`carry`), flare smoke (`gas`), boss.
- **El Sargento Bombo, not El Coronel**, is the boss, so El Coronel stays the street boss of "Zona liberada". His phases are `anillo`, `jauria` and `lluvia`. New enemies: Conscripto, Tamborero (`charge`) and Bengalero (`shoot`), plain toon bodies, so Baja costs the same.
- **La pilcha del Sargento** (`#e2742a`): 2 pieces +10% damage, 4 pieces +10% hits per second and +8% defence. Level 16 and up, shared experience formulas, nothing new saved. Presence index `i[6]` is 4.
- **Normal is 14 to 22 minutes.** In one run at level 16 with auto-fight and the mechanics solved at once, it took 13.8 min (floors 144, 128, 136, 173 and 245 s), so that is the low end.
- **Pending:** the hospital's solo journey counts only the boss loot left on the floor and fails when the player picks it up first. The stadium's journey also counts what went into the backpack. The help text still says "Hay tres raids".

## Batch 2: Street dressing and a palette per neighbourhood

- **Palette:** each neighbourhood has its own fronts (`TINT`) and sidewalk (`WALK`) in world.js: grey-blue Centro, terracotta Nueva Córdoba, sky-blue Alberdi, ochre Alta Córdoba, coral San Vicente, mint Cerro, pastel Güemes.
- **Stalls (`STALL`, `stall()`):** kiosco, diarios, verdulería, choripán cart, flores and Güemes' artisans' table. There is one at most per building block, in the middle of the sidewalk facing +z, where nothing else is solid. It is a low solid of 2.2×.9, at least 1 step from the wall, so the strip along the wall, the pedestrians' ring and the street stay free. Stalls are kept away from doors and bus stops. The structure shows at every quality, so collisions never depend on quality; the goods are DET.
- **Dressing (`dress()`, DET only):** puddles along the kerb, stickers on the corner lamp, and bin bags. Houses get puddles and stickers only, with no stalls. Everything is placed with `HSH`, so the city's `RND` sequence and layout do not change. Left for later: stalls on the house blocks of Alberdi and Alta Córdoba, which barely get any now.

## Batch 2, part B: Characters with 90s graffiti and rap-rock style

- **Bigger parts by scaling, not by new coordinates.** `grow` scales the head, face, close-up and glint together from the neck (`HK`, `HY`, `HZ` in actors.js), and the hands and shoes from their own centres. Old saves draw the same way, and the face cache key includes the quality.
- **Style covered by #32** (grills, 90s graffiti style, swagger, level-up close-up). This order only made the head, hands, sneakers and clothes bigger on top of it.
- **Style lives only on characters.** The thick, uneven ink outline (`inkMat`), two-tone shading (`inkGrad`) and spray grain (`spray`) apply to people, enemies and their weapons. Buildings, street life and raid props keep `outMat` and `toonGrad`. The grain is a cheap hash in the shader, so Baja still runs on a phone.
- **Grills:** five big gold teeth when calm, two rows of six when smiling or talking (talking means a speech bubble is up), and a glint at Media and Alta. Characters without grills show white teeth.
- **Movement is only visual.** The walk swagger, an idle pose per class (`look.cls`, also sent to other players) and the hit recoil move the body mesh, never `x`/`z`, hitboxes or combat timings.
- **The close-up frames itself.** It aims at the middle of the head, measured from the torso's bounding box so any hat counts, and pulls back enough to fit between the bars. Replaying it from Personaje gives no invulnerability and changes no saved progress.

- **Cocky, not worried (CARAS.md).** The calm face has brows with the inner ends down, eyelids and a half smile, with and without grills, for the player, enemies and street people. Laughing and winking keep the brows level or lower inside; only pain raises them. Under a visor or brim the brows sit just below it (a per-hat height in `faceGeo`), because the close-up camera sees the brim edge-on and it hides anything at its height.

### Level-up scene, replay button and smaller in-between effect

- **In-between levels get a short cheer, not a second close-up.** For 1.2 s the character raises a fist and grins, the grills glint once (Media and Alta), and a column of gold sparks rises inside a second ring. The sparks number 8, 16 or 24 depending on quality, so Baja stays light. The nudge only happens with shake on, and it never interrupts an attack or the player's movement.
- **Shake off keeps the close-up camera still.** There is no zoom punch and no sway. It still moves in at the start. Escape skips the close-up like any other key, and no longer opens Options underneath it.
- **The framing journey covers every creator option** (6 hats × 7 hair × beard × glasses, on desktop and phone). It starts each close-up as the game does and jumps to 1.85 s, so all 336 checks take under a minute.

## Batch 2, part C: A closer, lower camera, with the old one as an option

- **Default is about 15 % closer and seen from about 40° instead of 49°**: only the height changes (`.55` of the distance instead of `.76`). The zoom slider, rooms, the dark view and the ultimate's swing scale it as before.
- **The old camera is "Cámara de antes, lejos y alta" in Opc.**, saved as `OPT.far` with the other options; the cut-out through walls follows the real camera distance in both.
- **El Fisura Mayor pulls the new camera back 1.55 instead of 1.3** so he fits as well as with the old one; the old camera keeps 1.3. Neither shows his head when the player stands right in front of him.

## Journeys fixed before publishing the raids, skills, city and camera

- **No game objects come back from `run`:** an enemy returned from `page.evaluate` (`window.theFoe=…`, `me.tgt`) carries its three.js tree up to the scene, which the street dressing made too big to serialize, so the page died ("Execution context was destroyed"). These expressions now end in `;0`, or return `!!me.tgt`. The doors and seats chosen the same way do too.
- **La Cañada is crossed in two clicks (-96, then -90):** with the low camera, a point 12 steps away is below the screen, so a single click missed the canvas.
- **The hospital solo journey also counts the boss loot already in `P.inv`**, as the stadium's does, so a picked-up drop no longer fails it.

## Batch 2, part D: Used-car lot and the three classic cars

- **Usados Don Cacho on the Güemes block (-4, 2)** (`LOT` in data.js, `NB['-4,2']` in world.js, models in cars.js): El Unito level 20 $4.000, El Dunita level 30 $8.000, El Doce level 40 $12.000; original merged toon meshes with outlines, no brands.
- **Save:** optional `P.cars` (owned, never removed) and `P.car` (active); old saves load with neither. The active car is chosen in the lot window and parked on the curb at `LOT.park`, without collision; other players don't see it yet.
- **Pending:** driving the cars is out of scope for this order.

## Batch 2, part D: Driving

- **Handling (`dr` in `CARS`, data.js):** El Unito top speed 16, acceleration 12, turn 2.7 rad/s, grip 5, takes 85 % of the damage; El Dunita 13, 8, 1.9, grip 11 (it doesn't slide), 70 %; El Doce 10, 5, 1.6, grip 8, 45 %. Reverse is 40 % of top speed and braking is 2.5× acceleration. `sz` is half the length and half the width, for collisions.
- **Controls:** E beside the active car (2.8 units) gets in, E again gets out on the nearest free spot reachable from the car without crossing a wall. Arrows or WASD drive tank-style; on a phone the stick points where to go and the car turns there (pull the other way to reverse). H or the horn button honks; T or the tow button recovers the car.
- **Never trapped, never lost:** the car stops at the city's solids and never enters a room (`roomAt`), so no house or indoor place. Traffic, parked cars and other players' cars have no collision. T puts a stuck car on the nearest spot where it fits and can move; on foot it brings the car beside the player. Where the car was left is saved in `P.cp`; buying or choosing a car parks it back at the lot. Dying at the wheel gets the player out.
- **No harm:** cars pass through players, mobs and walkers without damage or push. No raid starts at the wheel; near a raid's gatekeeper E only gets out. No rolls or skills while driving.
- **Other players** get the car in presence (`cr`: car, heading, horn count) and draw it in the driver's place, with the driver hidden. Passengers are another order.

## Batch 2, part D: Passengers and other players seeing the car

- **Passengers:** E beside another player's car asks to ride (`v` kind `c`). Band mates get in at once, others when the driver accepts; 3 at most, listed in the driver's `pa`, and each one names the driver in `rd`. Passengers can't drive, roll, use skills or start a raid. E gets them out on the driver's free exit spot (`outSpot`), and they are put out the same way when the driver gets out, dies, disconnects or drops them.
- **Seen:** everyone in a car sits smaller behind see-through glass (`Cars.seats`, per model). Others draw the car ahead by the speed it sends (`cv`, at most 0.5 s) and ease its heading. A parked car is sent as `pk` (model, x, z, heading) and drawn where its owner left it within 48 units; this replaces the provisional row behind the lot curb from the customisation order.
- **Under the roof:** each model has its own rider size, height and seats (El Unito 45 %, El Dunita 47 %, El Doce 43 % and a little sunk), and wings and the weapon hide while riding, so no hat, hair or head of any look goes through the roof or the sides; a journey samples each car's height every 5 cm and checks every point of every look in all four seats.
- **Rate (from the code):** presence goes out only when it changes, at most once every max(0.3 s, n²/75 s) per player, plus one repeat every 8 s. Passengers keep sending their boarding spot (others place them from the driver), and `pk` changes only on getting out or towing. So a moving car is one sender: about 3.3 messages/s, each delivered to n-1 players (about 13 copies/s with 5 nearby). The channel stays under n(n-1)/max(0.3, n²/75) < 75 even with everyone moving, against a limit of 100.

## Batch 2, part D: Radio from the car

- **Same speaker, same player:** in the car the carried speaker goes with the driver and plays on getting in and out; nothing in `radio.js` changed. The player stays the official 256×200 embed.
- **Layout, not the player:** `#yt` comes after the place banner so nothing paints over it. On short touch screens (sideways phones) it sits bottom-left and, only while it shows, the stick moves to its right and the get-in/out button moves up.

## Batch 2, part D: Car customisation

- **Tuned in Don Cacho's window, for the active car**, saved per car in optional `P.mods[car]={c,t,s,low,spk}` (indexes into `PAINT`, `GLASS`, `STICK`; 0 = factory). Old saves load stock.
- **Prices** (`MODP`): paint $600, tint $300, sticker $400, low suspension $1.500, bass $2.000; back to factory or taking something off is free.
- **Model** (cars.js): paint and glass change, original side stickers, low suspension drops all but the wheels, roof woofers; a bass thump near the car capped at `BASS` (0.4) before the Effects volume.
- **Other players** get `md=[paint,tint,sticker,low]` (validated in `clean`) with both the moving car (`cr`) and the parked one (`pk`), and see it wherever it is; the bass is local only.

## Free camera, closer zoom and glasses under a cap
- **Free camera**: right-drag (two fingers on a phone) turns it all the way round and tilts it 12° to 60°; double right click or Inicio resets. `OPT.yaw`/`OPT.tilt`/`OPT.zoom` (4 to 44) are saved; keys, joystick and car steering follow the view (the car stick keeps the angle it was pushed at, since the car pulls the camera behind it). Below zoom 18 it looks up to the chest and head.
- **Walls**: the camera comes closer instead of entering a solid (room walls carry `h`, so it passes over them); the indoor cut-out lowers the walls on the camera's side; rooftop signs are double-sided and the arroyo got its missing walls. The minimap keeps north up and its arrow shows the view.
- **Glasses**: under a visor or brim the lenses sit lower, the brim's outline is thinned (`thin` in `merge`), and the lenses have none and the brows are not drawn: both showed as black lines across the face.
- **Los Túneles with two players** already worked (switches on Tramo 2, the garrafa goes to the middle of both carriers on Tramo 3); only the live test changed, to step on the switches and carry the garrafa.

## Play with friends: invite link, car race, gentler start
- **Invite link** is `?con=<name>`, only a name: the friend makes a character in one step, is found by name in presence and joins through a new invite kind `l`; if nobody answers in 6 s they start in Plaza San Martín.
- **Car race** (race.js) rides on presence only, with no new message: `rz` is the lobby `[id,circuit,started,t0,racers]` (not `ca`, the raid garrafa), `cj` the progress `[id,checkpoints,finish ms]`; the older lobby wins, like the raid host. Each car bumps itself away from the others.
- **The borrowed car** is `me.drive.rc`: never `P.car`, never `P.cp`, gone at the podium or on leaving; the race gives nothing, so levelling stays the same.
- **Gentle start**: level 1 enemies within 80 of the plaza come in ones or twos, 12 or more from any group, and are `calm` (no whistle, no group aggro). Other zones and levels did not change.

## Destellos de la pelea (hits.js)

- Estallido de historieta en cada golpe, estela del arma por paso del combo, chispas, siluetas al rodar o embestir y empujón de cámara. Solo se ve: no cambia daño ni tiempos.
- Todo sale de grupos con tope. En Baja van menos y sin siluetas; el empujón de cámara respeta la opción de temblor.
- Los personajes pierden las manchas de colores del aerosol; quedan el contorno grueso y la sombra dura.

## More to do with friends: tag, cops and robbers, plaza holdout, band photo
- **Games** (juegos.js) copy the race lobby on presence only: `jg` `[id,game,started,t0,players,extra]` and `jj` `[id,mark,when,walls]`; each player marks themselves (tagged, caught, freed) and works out the end from what they see.
- **Patrol car** is a borrowed car with `rc:2`: never `P.car` or `P.cp`, gone when getting out or at the end. The play area is a 40 circle on Plaza San Martín.
- **Plaza holdout** runs on the raid engine as a hidden raid `aguante` (not listed with the raids) dressed as the plaza: shared enemies and lives, no loot, no exp; `calc` evens everybody to the band's average level with base stats and common gear.
- **Records and photos stay on the device**: `localStorage['docta.aguante']` and a PNG download; nothing is uploaded or saved in the character.
- **Race lobby key is `rz`, not `ca`**: `ca` was already the raid garrafa carry, and the later key in the presence literal hid it, so a friend never helped lift. Presence keys must stay unique in `Net.tick` and `clean()`.

## Parlante, eventos y personajes

- El parlante baja rápido con la distancia, atrás y detrás de paredes, y sigue al jugador sin saltos (radio.js `heard`). YouTube solo deja cambiar el volumen.
- Eventos en la calle (eventos.js) cada 3,5 minutos, calculados con el reloj y la zona: los amigos que andan cerca ven el mismo sin mandar mensajes.
- Raids más parejas: vida x1,4 y daño x0,95 en Normal; x2,4 y x1,4 en Pesada.
- El contorno de los personajes se manda para atrás en profundidad: marca el borde y no asoma como rayas entre las piezas.
- **Marcar en el mapa** (guia.js): la marca es `P.gm`, la ruta sale de `findPath` con más alcance y la banda la ve en `gp` de la presencia.

## La calle compartida, jefe suelto, perro y ronda

- **Enemigos compartidos** (calle.js): el reparto sale de un azar fijo, así todos tienen los mismos (`sid`). A cada uno lo maneja un solo jugador y lo manda en `sm`; los demás lo siguen y mandan lo que le pegaron en `sd`, en partes de la vida total. Si se va, lo sigue otro con la vida que tenía.
- **Se ven los golpes de los demás**: estela o tiro por cada ataque, dibujo y estallido por habilidad (`kc`) y el daño ajeno en celeste.
- **Jefe suelto** cada 20 minutos, 12 minutos, mismo lugar para todos y del nivel de cada uno. Sus golpes van en `ba` y el que cayó en `jk`.
- **Perro** (`P.dog`, `dg`): se mueve en cada pantalla sin mandar nada. **Ronda** (`rn`, `rj`): el que la arma lleva las sillas y el turno.
- **Carrera**: flechas en el piso, flechas grandes en la esquina, cartel con la curva y aviso de contramano; la cámara mira más adelante.
- **Gestos entre amigos** (gestos.js): `ge` lo que hago, `gr` lo que contesto, `gx` la escena. Abrazo, beso, baile, caballito y chamuyo se aceptan; patada y calzón chino van sin pedir y se apagan en la misma ventana. No sacan vida ni cosas. El **chori dudoso** puede intoxicar; se cura con agua o mate y nunca mata.

## Fulbito, fuegos, bromas, disfraces, barrios y freestyle

- **Fulbito** (pelota.js): la cancha está en el Parque Sarmiento y es zona segura. La pelota la manda en `fu` el último que la tocó; los demás la siguen calculando.
- **Fuegos** (fuegos.js): `fw` es el último tiro. En Navidad y Año Nuevo salen solos, según la fecha de cada equipo.
- **Guerra de barrios** (barrios.js): sin servidor; cada pared guarda banda y hora, gana lo más nuevo y se cuenta de a cuatro por mensaje (`gw`). El 15% de experiencia ahora es para la banda dueña.
- **Freestyle** (freestyle.js): las flechas salen del número de la invitación, así los dos tienen las mismas. **Bromas y disfraces** (disfraz.js): `ef` lo que te hicieron, `dz` el disfraz. **Ranking**: `rk`, guardado en cada equipo.

## Interiores, truco, karaoke, laburos, mascotas y versiones

- **Versiones**: `VER` (data.js) sube en cada publicación junto con el `?v=` de index.html. Con versiones distintas el reparto de enemigos y la lista de gestos no coinciden: no se comparten enemigos ni gestos y se avisa que recarguen.
- **Reparto por manzana** (`Calle.cell`): cada manzana tiene su azar y su rango de `sid`; cambiar una no corre a las demás. En `sm` viajan también tipo, variante y nivel, y manda el que lo maneja.
- **Interiores** (interiores.js): aguantadero por nombre de banda y dos edificios con ascensor. Se arma uno por vez lejos de la ciudad; `hs` dice dónde está cada uno y `hm` junta las mejoras de la banda. Las fotos quedan en el equipo.
- **Truco** (truco.js reglas, mesa.js pantalla): a 15, sin flor. Los dos reparten con el número de la invitación y mandan sus últimas jugadas en `tc`. Plata del juego.
- **Karaoke** (karaoke.js): temas y letras propias; `ko` lleva tema, segundo, puntaje y altura, y cada equipo hace la voz.
- **Laburos** (laburos.js): `lb`; cada uno manda lo suyo y todos suman. **Levantar en la calle** (revivir.js): mismo `rv` que en las raids, 25 segundos.
- **Mascotas** (bichos.js): `P.dog.t` es el tipo, `P.pets` guarda las otras; `dg` lleva el tipo tercero.
- **Barrios nuevos**: dos filas al sur (Villa El Libertador y Barrio Jardín). Sus paredes van al final de `W.walls`, porque la guerra de barrios usa el orden.
- **Vecinas** (vecinas.js): Romina, Jésica, Kiara, Tobi y La Mili son gente trans del Centro, con oficio y charla. No son enemigos ni un chiste: mantenerlo así.
- **Teclas** (teclas.js, se carga primero): traduce la tecla apretada a la de fábrica de esa acción antes que los demás oyentes. El resto del código sigue usando las de fábrica; para mostrarlas, `Teclas.lab`. Se guarda en el equipo.
- **Fatalities** (fatal.js): solo a la gente sin nombre de LIFE, nunca a los vecinos con nombre. De dibujo animado y sin sangre. `ft` lleva cuál, dónde y la semilla de la ropa, para que todos vean lo mismo.
- **Pasar y cambiar cosas** (trueque.js): `gv` son los últimos seis pases numerados. El intercambio (`tq`) numera cada oferta y se cierra cuando los dos aceptaron la versión actual del otro; aceptar traba lo propio, y si uno sale justo cuando el otro cerró, se cumple igual.
- **Pelea en vivo**: con enemigos compartidos peleando cerca se manda cada 0,16 s (`Calle.hot`) y el que mira adelanta la posición con la velocidad que traía.
- **Armas** (armas.js): `P.ar` guarda fierros, nivel, especial de la clase y bronca. Pegan según `D.dmg`. `ax` son los últimos ocho tiros o explosiones, solo para verlos: el daño a enemigos ajenos va por `sd` como siempre.
- **Autos**: solo explotan los que circulan (LIFE), que son adorno de cada equipo; la explosión se ve en los demás. Los estacionados y el propio no se rompen.
- **Batalla campal**: evento con 14 enemigos en dos bandos (`bq`) y `sid` desde 10000, compartidos. Los uniformados de los eventos aparecen cuando llegás.
- **Fulbito brusco**: `fk` avisa barrida y traba. Dentro de la cancha, rodar barre y la tecla del fatality traba.
- **Canchas y barras** (canchas.js): Belgrano en Alberdi, Instituto en Alta Córdoba y Talleres en Barrio Jardín, solo con nombre y colores, sin escudos. En las tres se juega al fulbito (`CANS`; `CAN` es la más cercana). `P.hin` es el cuadro; la barra propia no es blanco ni ataca, las otras buscan al hincha rival y al que no es de nadie lo dejan tranquilo. Usan la pelea de Quil.
- **Foto de la banda** (foto.js): poses reales en vivo; `pz` lleva la pose, dónde se para la fila y el número de disparo. La foto se arma en cada equipo.

## Poderes por ronda, ruedas, jefes y dados

- `olas.js`: el aguante ofrece tres cartas en cada oleada impar desde la 3, y las raids al limpiar cada piso. Los poderes viven en `Olas.h` y en `buffs` con `ol`; se borran al salir. No se mandan por la red: cada uno aplica los suyos y a los demás les llega el daño, como siempre.
- `ruedas.js`: multiplican la velocidad a pie entre 1,22 y 1,45. Si te pegan, por dos segundos volvés a la velocidad normal. Viajan `ru` (en qué andás), `rt` (trucos) y `rs` (a quién te subiste en el skate enorme).
- `jefes.js`: el escudo lo lleva el que maneja al jefe y viaja como último número de su fila. Los jefes de la calle usan siempre `Calle.bossStep`.
- `dados.js`: el resultado se sortea antes de tirar y cada dado termina con esa cara para arriba. Se paga cuando frenan.

## Trucos, robos y sangre

- `ruedas.js`: `rt` lleva cuenta * 20 + 10 si es de rampa + el truco (5 es baranda). La pista está en RAM y RAI, en un hueco libre del parque.
- `robos.js`: `ro` avisa un robo en la calle y `rb` el asalto en curso. Durante el asalto, desde que suena la alarma, la zona segura no protege (`Robo.hot`). La plata se cobra al escapar.
- `sangre.js`: solo con armas de fuego y explosiones, sobre enemigos y gente sin nombre. Los vecinos con nombre y los perros quedan afuera. `m.gk` recuerda con qué le pegaron y `go` avisa los civiles caídos. Se apaga con `OPT.gore`.

## El Pelado, Alma de Diamante y After del Space

- `lugares.js`: LUG son interiores de un solo ambiente (`In.r.k=='l'`). El After es una raid (`RAIDS.after`), para que los zombis y DJ Cresta sean los mismos para toda la banda; se entra por el ascensor del Edificio Space (`EDI[2].up`).
- `Luces` baja la luz general y mueve haces y focos. Sin estrobo.
- `timba.js`: POK (póker) y BIL (pool) son motores sin pantallas. La ruleta saca el número de la hora, así todos ven la misma bola. El pool con un amigo manda solo el último tiro (`pb`) y cada uno hace la cuenta con sumas, productos y raíces, que dan igual en cualquier navegador. El póker es contra tres de la casa.
- Nivel: `need` bajó a 12 + 9·nivel^1,25.

## Pelea con peso y primera persona

- `pelea.js`: poses puestas encima de `anim()` (MOV). El golpe propio pega a la mitad de la animación y el del enemigo justo al terminar el aviso (TELL), así lo que se ve coincide con el daño. `rodear` mueve a los enemigos mientras esperan; `justo` premia rodar en el momento del golpe. No se manda nada nuevo por la red.
- `primera.js`: `OPT.fp` es la preferencia y `Primera.on` si se está viendo así ahora (manejando, en fotos o caído vuelve a la cámara normal). Los brazos son una copia de los del personaje pegada a la cámara. En primera persona los enemigos guardan un poco más de distancia para que no tapen la pantalla.

## Esqueleto y movimiento (rig.js)

- Cada persona es un `SkinnedMesh` con 15 huesos. Los huesos son los mismos grupos de antes (`legL`, `torso`, `armR`...) más rodillas, tobillos, pecho, cabeza, codos y muñecas, así el resto del juego sigue posando igual. Lo que se cuelga va en `A.cx` (pecho), `A.hd` (cabeza) o la muñeca, no en `A.torso`.
- `anim()` y los que posan después escriben la intención. `Rig.all` corre una vez por cuadro, justo antes de dibujar, y arma el movimiento: paso atado a la distancia recorrida, pies con cinemática inversa, inclinación por aceleración y resortes en cada articulación. Si alguien tocó las piernas después de `anim()`, respeta esa pose y dobla la rodilla sola.
- `pose='dead'` es un muñeco de trapo (`Rig.trapo`): puntos con masa y largos fijos, empujado por el último golpe (`A.lim`). Es local, no se manda por la red.
- Para copiar un personaje o una parte se usa `Rig.clone` y después `Rig.drop`; `clone(true)` solo dejaría la copia atada al original.
- Las proporciones cambiaron (piernas y brazos más largos, cabeza, manos y zapatillas más chicas) con la misma altura total: `HIP`, `HK` y `RY`.

## Fierros a la vista (fierros.js)

- Sigue siendo un RPG: se dispara con la tecla de siempre y `Armas.aim` elige el blanco. En primera persona pesa mucho más el que está en el centro y no se le tira a nadie que quede a la espalda o muy al costado.
- `FIE.make` arma el modelo (caño a -Z) para las dos vistas. En primera persona va colgado de la cámara y las manos llegan con `Rig.ik`; en tercera, `FIE.hand` lo alinea con el antebrazo.
- `Armas.show` avisa con `FIE.shot`; la traza sale recién en `FIE.out`, cuando el arma ya está acomodada en ese cuadro, así nace en la punta del caño.

## Cielo, detalles y terminación (cielo.js, ciudad.js, pinta.js)

- `Cielo` saca la hora y el clima del reloj, así no se manda nada por la red. `Cielo.ho` y `Cielo.cl` los fijan a mano para probar. Adentro, en raids y en el título `Cielo.night()` devuelve la luz de siempre.
- Cambia colores e intensidades, no la cantidad de luces: así no se recompilan los materiales.
- `Ciu` agrega detalle con `HSH`, nunca con `RND`, para no mover el resto de la ciudad, y no agrega choques. Va en `W.det`, que en Baja no se dibuja.
- `pinta.js` es un estilo por encima del de `index.html`.

## Rarezas (rareza.js)
Cada pieza de marca para arriba lleva extras en `g.af` y las legendarias un poder en `g.lp`. Las piezas viejas los reciben al cargar (`Rar.old`). `Rar.clean` valida lo que llega por trueque. El Chispa cambia los extras en el Taller.

## Tu casa (hogar.js)
Una sola casa por jugador, guardada en `P.mc`. La distribución viaja por presencia en `mh` y se valida en `clean`. Las visitas entran solo mientras el dueño está adentro.

## Historias de barrio (historia.js)
`CAPS` describe cada historia en pasos: diálogo (`h`), bajas (`k`), visita (`v`) y pelea (`a`). El avance es de cada jugador y las peleas no se comparten. Cada final deja una ventaja permanente que suma `Hist.sum`.

## Camino San Carlos y El Shopping Vacío (shopping.js)
El mapa creció dos filas hacia el sur (`j1:12`). Las filas nuevas van al final para que los identificadores de los enemigos existentes no cambien.

## La ciudad grande (mundo.js)
El mapa va de -8 a 12 en i y de -7 a 15 en j. Las manzanas nuevas usan identificadores de enemigos desde 1000 y las paredes nuevas van al final de `W.walls`, así lo guardado sigue valiendo. Aeropuerto, sierras y Uritorco son terreno abierto (`Mundo.ab`); Ferreyra usa las calles de siempre con otras manzanas. Los cerros son macizos: el suelo del juego es plano.

## La Nave (nave.js)
Raid sin final: 99 pisos generados con el número de la semana, iguales para todos. Reusa pisos, vidas y poderes de las demás raids. `Nave.tune` ajusta a los enemigos según el piso y su rareza en el anfitrión y en los demás.

## Álbum, changas y tapitas (vicio.js)
Las figuritas salen de `MOBS`, `NPCS` y `CAPS`, así lo que se agregue entra solo. Los retratos se dibujan con el modelo real cuando hacen falta. Las changas salen de la fecha y del nivel. La racha cuenta días completos y no se pierde por faltar. Regalar repetidas viaja por presencia en `fg`.

## Autos y calle (manejo.js)
Las carrocerías salen de un perfil lateral extruido (`CHP`), sin marcas ni modelos reales. La chapa lee un cubo de reflejos que se actualiza de a una cara. La calle mojada lee la escena dibujada al revés, a media resolución, solo en calidad Alta y con lluvia o de noche; si el juego va lento 5 segundos se apaga sola. El desenfoque compara la cámara con la del cuadro anterior y deja nítido el auto. No suma luces, para no recompilar materiales.

## Voz con distancia (voz.js)
Audio directo entre navegadores con WebRTC. Supabase solo lleva la oferta y la respuesta de cada par (`sig` en live.js), con las rutas ya juntadas para gastar dos mensajes por conexión. Arranca apagada en cada visita y antes de prenderla se avisa que te escucha cualquiera que esté cerca y que las compus se ven la IP. Silenciar corta la conexión en los dos sentidos. Usa STUN público y no hay TURN: en redes cerradas algunos pares no conectan (`LIVE_CFG.ice` permite sumar uno).

## Más Córdoba (cordoba.js)
Bodegones y shopping son lugares con puerta (`LUG` con `own:1`): se apoyan en la cara de un edificio que ya existe, así no cambian las paredes pintadas ni las manzanas. La carta deja una sola mejora por vez. Las tiendas sortean con la fecha y el nivel. El trolebús sale del reloj, igual para todos, y no manda nada por la red. El Arco y el reloj cucú se dibujan al armar la ciudad.

## Primera persona en el auto (cabina.js)
La cabina se arma con el perfil del mismo auto y se cuelga de su carrocería, así se inclina con ella. El espejo dibuja la escena desde la cola cada dos cuadros, salvo en Baja. El orden de cámaras cambió: `OPT.cv=2` marca que ya se tradujo la elección vieja.

## Persecuciones (cana.js)
Las estrellas son `P.heat`. `Vial` trata las calles como una red de cruces y `Vial.drive` maneja solo; lo usan los patrulleros. Cada jugador simula los suyos y los demás los ven por presencia en `cn`. Que te agarren cuesta el 8% de la plata y nada más. A pie, el patrullero baja dos policías y reemplaza a los refuerzos de antes.

## Taller (tuner.js)
Todo queda en `P.mods[auto]`. `Tun.drv` da el manejo con mejoras; en carreras con auto prestado no cuentan. Lo que se ve viaja en `md` (10 lugares). El neón es un resplandor pintado, no una luz. El estéreo usa ritmos propios que salen del reloj, así todos los oyen iguales, y viaja solo el número de tema (`es`).

## Física de pelea (fisica.js)
Los que caen usan el muñeco de trapo de `rig.js`; `Fis.down` decide cuándo y `Fis.up` los levanta donde quedaron. Los jefes no caen. Las cosas de la vereda salen de `HSH`, así están en el mismo lugar para todos, pero cada uno mueve las suyas: por la red (`fz`) solo viaja lo que revoleás y la gente que atropellás. Los atropellados siempre se levantan.

## Tomas de cine (cine.js)
Duran entre uno y dos segundos, no frenan el juego y se cortan con cualquier tecla. La cámara normal se calcula igual y la toma se mezcla encima, así volver no salta.

## Picadas (picadas.js)
El rival usa `Vial` y se acomoda a la velocidad de tu auto, así la carrera es pareja con cualquier mejora. El fantasma se guarda en este navegador (`docta.fant`); por la red van solo los tiempos (`pt`) y dónde está el rival (`pi`).

## Esquinas (esquinas.js)
Quién manda sale de las paredes de `barrios.js`. Las bandas de la ciudad arrancan con paredes de fecha 1 para que cualquier pintada les gane. Las oleadas se generan con el número de barrio y de oleada, así los de la banda pelean contra los mismos.

## Golpes (golpe.js)
Cada jugador lleva su golpe y se combina con los de la banda por presencia (`gb`): la bóveda va por el que más avanzó y las bolsas se unen en una máscara. El blindado se mueve por el reloj.

## Negocios (negocio.js)
`P.neg` guarda la última cobranza y hasta cuándo hay mercadería; la caja se calcula al mirar, sin nada corriendo. Junta hasta doce horas.

## Cámara
A pie, si hay una pared pegada atrás, la cámara sube y mira desde arriba en vez de acercarse a la nuca (`camUp` en game.js).

## Rampas (rampas.js)
Veinte lugares fijos en `RMP`, elegidos con el mapa actual: media cuadra libre, lejos de los circuitos de picadas y de las esquinas. Si cambia el mapa hay que volver a elegirlos. No son paredes: la altura sale de `Ram.h(x,z)` y se aplica al dibujar, así `carFits` y el resto no cambian. En el aire `Ram.fly` reemplaza a `stepCar`. `sj` lleva altura y giro a los demás.

## La libreta (libreta.js)
Los objetivos leen lo que ya se guarda (`P.rk`, `P.neg`, `P.rmp`...), sin contadores nuevos, así lo hecho antes vale. `P.lib` solo guarda lo cobrado.

## Depósito (deposito.js)
`docta.dep` es de la compu, no del personaje: por eso cada pase guarda depósito y personaje juntos. No viaja entre dispositivos.

## Temblor de cámara
Todo pasa por `shk()` (0, 0,28 o 1). Es una onda, no un salto al azar por cuadro, y los pasos de los jefes enormes casi no la mueven.

## Tamaño de los autos
`CS` (manejo.js) agranda todos los autos al dibujarlos; las medidas de `CHP` no cambian. Los choques (`CARS.sz`) crecieron menos, para que sigan entrando en las mismas calles.

## Arranque
`boot()` espera al evento load: antes podía correr con archivos sin bajar y quedaba en "Prendiendo los faroles".

## Estilo realista (REAL en actors.js, realista.js)
Es lo normal; `OPT.real=0` vuelve al dibujito y recarga, porque cambia la forma de los cuerpos. Sin contorno se dibuja un 25% menos de objetos, y eso paga los materiales nuevos. Cada material de `Real.mat` necesita su propia `customProgramCacheKey`: si no, Three comparte el programa entre todos y los techos no se recortan adentro.

## Personajes ilustrados (persona.js, modelos.js)
Pedido de Luciano: que todos los personajes tengan un estilo dibujado propio, hecho en Blender, sin perder la actitud de la primera versión (graffiti, ropa XXL, zapatillas gordas, gorra, tinta gruesa). Diseños originales: no copiar personajes ni tapas de discos de nadie.
- `piezas.py` (con `lib.py` y `gente.py`) corre en Blender 5 como módulo de Python: `python piezas.py modelos.js`. Exporta cuerpos, ropa, caras, gestos, pelos, gorras y la tabla de skate por separado, cada pieza en el espacio de su hueso. `modelos.js` no se toca a mano.
- `Mod.cuerpo(look)` junta las piezas según la pinta y arma las cinco geometrías con sus pesos. `Mod.cara` hace el gesto. Colores por ranura (`@hood`, `@skin`...).
- Campos nuevos del look: `cu` contextura, `al` altura, `ca` cara, `na` nariz, `must` bigote. Viajan por la red. Al que no los tiene le salen siempre iguales, por hash de piel y pelo.
- Se eligen al crear, y gratis en Personaje y en las dos peluquerías (`WIN.cuerpo`).
- La tinta de los personajes es un casco invertido con normales alisadas (`nk`). A más de 25 m se apaga. La de la ciudad sale de la profundidad en `fx.js` (Media y Alta).
- Alturas: HIP 1.34, tobillo a .15 del piso, cabeza en `CAB`. Si se cambia el largo de las piernas hay que cambiar `RY` en rig.js y volver a exportar.

## Ruedas con pies y manos clavados
`A.pies` y `A.manos` (en el espacio de A.lift) dicen dónde va cada pie y cada mano; `Rig.pisa` y `Rig.agarra` doblan piernas y brazos hasta ahí. `Ruedas.skate` maneja el skate; `Ruedas.agarra`, rollers, BMX y changuito.

## Pilchas, peluquerías, tatuajes y ferias (pilchas.js)
- La ropa de vestir (`P.rop` lo que hay, `P.ves` lo puesto, `P.vq` 1 = mostrar el equipo) va aparte del equipo: no cambia números. `dressed()` la aplica arriba del equipo; el disfraz tapa todo.
- Diez locales con puerta propia agregados al final de `LUG` (`own:1`, los abre cordoba.js): tres `pelu`, cuatro `ropa`, dos `feria` y un `tatu`. No cambiar el orden: `Pil.sh` sale del índice (LP0+3 y LP0+7).
- Lo que se prueba queda en `Pil.pv` y se descarta al cerrar la ventana. Se paga por campo cambiado.
- La feria usa una semilla por día: la misma ropa para todos. El regateo y lo vendido se guardan en `P.fam`.
- `Vis` dibuja a tu personaje en vivo adentro de las ventanas: lo pinta en una esquina de la pantalla antes que el juego y lo copia a `#pvc`.
- Telas (`tp`, `lp`, lista `PATS`), dos colores de pelo (`hc2`, `hm`), marcas (`mk`), piercings (`px`) y rasgos (`ojo`, `cej`, `ore`, `la`) viajan por la red: están en `LK` y `LKS` de net.js. Las telas se dibujan en el sombreado (`pintura`), no son imágenes.
- `modelos.js` y `modelos2.js` son un solo archivo partido en dos porque la subida por la web no deja pasar 3,8 MB juntos.

## Frases y bandas de música (frases.js)
- `Fr.una(n,cerca)` elige qué dice cada uno: lo suyo, algo sobre vos (pelo, ropa, ruedas, vida, búsqueda), el barrio, la hora o el clima. También habla la gente de la vereda.
- Enemigos nuevos: punk, metalero, rolinga y trapero (pinta en `bandLook`). Los de las juntadas (`ju`) son vecinos: no pelean.


## Cámara VHS (vhs.js)
- `Vhs.saca/guarda/pon(modo)`. La cámara se acomoda al final de todo (envuelve `Foto.cam`) y el efecto corre después de `FX.render`: copia la pantalla a una textura, la pasa por un sombreado y la vuelve a dibujar. Sin cámara en la mano no cuesta nada.
- Se graba un lienzo aparte de 960x720 con `MediaRecorder` (mp4 si el navegador puede, si no webm) y el sonido de `AU.mg` y `AU.sg`. Cintas en IndexedDB `docta.vhs`, máximo 14 de tres minutos. No salen del equipo.
- Red: `vh` (0 nada, 1 cámara en la mano, 2 grabando).

## Tatuajes del cuerpo (tinta.js) y placard
- Un solo lienzo con doce dibujos. `pintura()` lo envuelve en la piel según `pt.w`: 20 a 31 brazo, +40 lado derecho, +100 pierna, 220 cuello. Pinta: `tbi tbd tpi tpd tcu tco`.
- `Pil.mig(p)` corre una vez por personaje: lentes, gorra, pañuelo y demás pasan de la pinta (`P.look`) al placard. Desde ahí `P.look` guarda solo cuerpo, cara, pelo y tatuajes.
- Gestos: la cara de base es seria. `habla` es para hablar; `risa` solo al festejar, bailar o brindar.

## Mascotas ilustradas (bichos.js, mascotas.py, modelos3.js)
- `mascotas.py` se carga dentro de `piezas.py` y exporta aparte a `modelos3.js` (`MODM` piezas, `MASP` articulaciones, `MODMB` datos). Ese archivo baja con `async`: hasta que llega no se dibuja ninguna mascota y el juego arranca igual.
- `Bicho` arma cada una con partes sueltas y las anima por cálculo. `BICH` tiene nombre, grupo, frases y colores. El orden de `BICH` no se cambia: es el número que se guarda y se manda. `dg` es color, collar, bicho y accesorio.

## Guardia y técnica de los enemigos (guardia.js)
- Envuelve `hitMob`, `hurtMe`, `basic`, `cast` y `press`. Tu daño lo decidís vos (cubrirte, desviar, que te rompan) y la guardia de cada enemigo la decide su dueño, así por la red solo viaja `cq` (cubierto).
- `tec(m)` da las probabilidades de cada enemigo según nivel y `m.s`. `turno(m)` limita cuántos atacan a la vez. `golpe(m)` elige golpe normal, cargado, amague o doble; el aro del piso dura lo mismo que el golpe.
- `m.qb` es la ventana para rematar. El mareo de guardia rota dura 1.13 a propósito: con más de 1.15 `Fis` lo tira al piso.

## El Galpón (ring.js)
- Local de `LUG` con ring. `Ring.on` apaga la zona segura mientras se pelea (`safeAt`). Los rivales son `mobs` comunes con `m.pinta`, `m.tec` y sin `sid`: no se mandan por la red. Perder no mata: se corta en `Olas.save`. `P.club` es el escalón.

## v52: sonido, rocola y ciudad sombría
- `musica.js` (Mus): dos canales con cruce y un tercero para lugares (bares, autos con música). `POOL` dice qué suena en cada situación, `TEMAS` y `GEN` son la rocola. Los MP3 se bajan recién cuando suenan. Si fallan varios, vuelve la música vieja hecha en vivo (`AU.tick`).
- `sonido.js` (Son): `Son.p(nombre,{x,z,v,r,w,e})` toca un sonido con distancia, lado y eco. `Son.F` traduce los nombres de `AU.fx`. Los pasos salen de la fase del esqueleto (`Rig`), y `Son.piso` decide la superficie. `Son.bed` maneja los ambientes en bucle.
- `sombra.js` (Som): toda la gradación de color, el cielo y el clima sombrío. No agregar otra gradación en otro lado. `OPT.som=0` la apaga.
- Se regeneran con `musica_temas.py` y `sonido_banco.py` (necesitan fluidsynth y los bancos que nombra CREDITOS_SONIDO.md).
## Ciudad nueva (urbe.js, urbeTinta.js, urbeKit.js, urbeHitos.js)
- `bpy` no se pudo instalar (solo hay Python 3.9), así que el kit es JS: el estilo lo pone el shader y no hay modelos nuevos.
- `flush(scene)` junta los buckets por sector de 64 m en un `THREE.Group` (`Urbe.sec`). Las fachadas, los carteles y el follaje van en un solo `MeshToonMaterial` con tres `DataArrayTexture`; `aU` dice arreglo, capa, brillo y tipo. Calle, vereda, agua, luz del piso y chapa siguen con su material.
- `Urbe.cull()` esconde los sectores más allá de la niebla y los detalles a más de 78 m. Solo los sectores a menos de 46 m hacen sombra, y la sombra se actualiza un cuadro sí y uno no (Media y Alta).
- `G` tiene menos caras (cilindros de 7, ico sin subdividir): es lo que más bajó los triángulos.
- La tinta de pantalla va en `FX.comp` (borde por profundidad, posterizado, paleta por hora, trama en sombras y cielo), así ciudad, gente y mascotas comparten el mismo dibujo. En Baja solo quedan las texturas entintadas.
- `tree()` gasta los mismos `RND()` que antes: si cambia, se corre todo el mapa.
- Los hitos (`urbeHitos.js`) son solo dibujo: envuelven `buildings`, `blade`, `stall`, `Ciu.frente` y `Mundo.hitos`. En la Manzana Jesuítica el lote se dibuja en un bucket descartable (mismos `RND()` y `solid`) y la iglesia mira a +z para no tapar las paredes para pintar.
- `Tinta.car()` le pone a autos, estacionados y cabina la misma luz en escalones y rayado de la ciudad. La tormenta de noche usa la paleta `mojada` (verde) y sube `uMx`.
## Zona Liberada y guerra de bandas (sagacaps.js, saga.js, banda.js)
- La campaña guarda todo en `P.zl` (capítulo, paso, decisiones, estrellas). Cada paso se arma de nuevo desde ahí: morir, irse o recargar te deja en el mismo paso, nunca a mitad de una animación.
- Con amigos (junta o banda), el que está en el mismo paso y cerca avanza junto al otro. En las defensas y los jefes, los que están cerca hacen aparecer a esos enemigos y ayudan. La presencia manda solo `[capítulo, paso, fase, nivel]` y la banda `[nombre, colores, t0, salas, resultado]`. El tag viaja una vez cada cuatro ventanas.
- Los reclutas no son `mobs`: no viajan por la red ni ocupan `sid`. Pelean con daño directo y, si los noquean, vuelven a los 60 s.
- Los ataques de las bandas rivales salen del reloj (bloques de 30 min, hora de Córdoba, misma semilla para todos). El host es el que fundó primero y, si empatan, el de id menor, como en raid.js.
- El asalto final es una raid escondida (`RAIDS.asalto`, no enumerable), así entra a `RK` y los amigos se suman con `rjoin` sin aparecer en la lista de raids.
- El parche de la espalda y las banderas usan el mismo dibujo del tag (`P.bd.tg`, en formato `drawFree`); no hay una textura nueva por cada pared.
## La nube (nube.js, nube.sql)
- Seguridad del SQL: las tablas tienen RLS prendido, ninguna política y ningún permiso para `anon`/`authenticated`. Solo se entra por funciones `security definer` con `search_path = ''` y nombres completos (`extensions.crypt`).
- La clave se guarda con `crypt` y `gen_salt('bf')`. Si el apodo no existe, igual se hace un bcrypt de mentira, así el tiempo no delata nada, y cualquier falla responde `{error:'datos'}`.
- La sesión es un token al azar de 32 bytes: en la base se guarda solo su sha256. Vence a los 60 días y hay como mucho 10 por cuenta. Cambiar la clave cierra las otras; borrar la cuenta pide la clave y borra todo en cascada.
- Frenos: 5 fallos por apodo cada 15 minutos, 60 cuentas nuevas por hora, 400 KB por guardado y 1 MB por cuenta. Las claves válidas son `0 1 2 dep`. Las funciones internas no se pueden llamar desde afuera. Todo es `if not exists`/`or replace`, así se puede pegar dos veces.
- Sube los tres lugares de `docta.v1` y el depósito, cada uno comprimido con gzip (`z`). Fotos, VHS y opciones quedan en cada equipo. Cada lugar se compara contra el hash de la última sincronización (`S.h`), así solo viaja lo que cambió.
- `rev` es la revisión: si la base no coincide, la función devuelve lo de la nube y se muestran las dos tarjetas por lugar. El lugar que se está jugando cuenta siempre como cambiado: nunca se pisa sin preguntar.
- Nada local se borra: lo que se reemplaza queda en `docta.nube.resp` (las últimas 6 copias), con un botón Recuperar. Las versiones son los últimos 3 guardados de la nube y, con el guardado de cada minuto, pueden quedar cerca en el tiempo.
- Al cerrar se manda sin comprimir (`j`), con `fetch` y `keepalive`, porque comprimir es asíncrono. Si no hay internet queda `pend` y se manda con el evento `online` o en el próximo minuto.
- Si la RPC devuelve 404 es que el SQL no está corrido: se muestra "La nube todavía no está prendida" y se juega como siempre.

## Cuerpos, manos y gestos (forma.js, manos.js, actua.js)
- `forma.js` deforma las piezas de Blender al leerlas (`Mod.pz`): brazos, piernas, torso y zapatillas. Toda la ropa pasa por ahí, así que una prenda nueva sale con la forma correcta sola. Los largos de brazo (`RY`, `AL`) y los hombros (`CUER`) también se cambian ahí.
- `manos.js` sale de `manos.py` (siete poses de mano) y `manos_cuerpo.py` (torso y brazo en cuero), con campos de distancia y marching cubes. `Actor.mano('armR','palma')` cambia la mano. `''` vuelve a la de siempre.
- `top:'pelado'` es en cuero. En las pintas femeninas se ve musculosa. En el jugador lo prende `look.sr`. `look.ded` es el color de las yemas.
- `actua.js` (Actua): todos los gestos por cuadros clave. Los brazos se escriben con `mano(x,y,z,codo)`, o sea dónde va la mano, y se interpolan como cuaterniones. Los vasos se enderezan contra el mundo.
- La primera persona usa el mismo motor (`Primera.clip`) y, en los gestos, copia los brazos del personaje.
- Los pasos suenan apagados y solo los propios. `OPT.pasos=0` los saca.
- Las prendas de arriba se acortan hasta la cintura (`co` en `Forma.torso`) y caen derechas: si se abren abajo parecen un vestido. En `pintura`, `dk` le da borde de luz fría a la ropa negra para que no se funda de noche.

## Formas raras (deforme.js)
- `look.fo` son 17 números del 0 al 8 (4 es normal), en el orden de `FOR`. No cambiar el orden: se guarda y viaja por la red. Si se agrega una medida, va al final y hay que aceptar el largo viejo.
- Se aplica después de vestir (`Mod.cuerpo`, `Mod.brazo1`, `Mod.cara`) y en `Rig.build`. Los jugadores llevan `cls`, así que sin `fo` quedan normales. A la gente sin `cls` le sale una forma según su pinta (`Forma.de`). `look.lindo` la deja normal: lo usan las vecinas con nombre.
- Remera, musculosa y camiseta van adentro del pantalón, con `cinto` o `elas` (elástico para jogging, bermuda corta y pollera).

## Balance y manos (v58)
- `Rar.hit` y `Olas.hit` cuentan solo golpes propios. Todo daño que no salga de la mano va con `zo:1` (fuego, zonas) o `dog:1`: antes el fuego de Brasa prendía más fuego y crecía sin parar (de 2 a más de 500 en cuatro segundos).
- `brecha(lv)`: más de `BR.d` niveles arriba, entra 7% menos por nivel y te pegan 6% más. No corre en el Aguante ni en duelos.
- `gearLv(g)`: el equipo rinde hasta tu nivel + `GEARX`. El ítem guarda su nivel real.
- Manos: `T` afina la tinta de afuera en los dedos y `X` pinta la raya entre dedos. Con la tinta gruesa se veían agujeros negros. En `abierta` los dedos van pegados a propósito.
- Bufanda: `P.sinb` (1 = guardada). `P.sb` ya es de los sobres del álbum.
- Bardo (v59): la búsqueda (`P.heat`) se muestra con una pintada y sus palabras (`BARDO` en cana.js), nunca con estrellas. Al perder dice "Te fajaron".

## Patrulla en moto (moto.js, v60)
- La moto se arma en `Moto.geo()` y cuelga de `A.body`. Pies y manos se acomodan después de `Rig.one` con `Rig.pisa` y `Rig.agarra`. Al morir, `Moto.suelta` la cuelga de `A.root` y la acuesta sola: no va atada al muñeco de trapo.
- `pintura` lee `pt`. Una geometría hecha con `merge` no lo trae y WebGL manda (0,0,0,1), que se leía como tela a rayas. Ahora eso cuenta como liso.

## La Gira, clase DJ y qué hago ahora (v61)
- `gira.js`: ocho fechas (`GIR`), cada una con su previa (`pre`: `ju` juntar, `re` repartir, `ll` llevar equipos), su público y su trampa (`tw`). Todo el tema sale de `chart(fecha, dificultad, semilla)`: misma semilla, mismas notas. Así funcionan la batalla de cabinas (invitación `m`, código `azar.fecha.dificultad`) y la fecha de la semana.
- El reloj del tema (`S.t`) sigue al audio de a poco. Si se salta de golpe, las notas tiemblan.
- En la cabina cada uno está en su propio lugar (`In.hs` lleva el id): en batalla solo viaja el puntaje (`gi`). `gw2` es el puntaje de la semana.
- Con las ocho en oro: 5% de daño y de experiencia (`Gira.sum`, colgado de `Rar.sum`).
- `ahora.js`: la tarjeta de la izquierda y la ventana "¿Qué hacemos?". Para sumar una actividad: `Ahora.P.clave` si tiene pasos y una línea en `Ahora.L`. `P.trk` es lo que elegiste seguir.
- `LUG` con `no:1` no pone puerta en la ciudad: se entra desde la actividad.

## Luz de cine (luz.js, v62)
- Todo sale de una textura de ruido (`Luz.u.tNo`: RG relieve, B altura, A grano). Las paredes la leen en el espacio del mundo, así que no hizo falta ninguna imagen nueva.
- El relieve entra antes del degradé en dos tonos: se ve sobre todo donde termina la luz. Más fuerte parece revoque roto, y en las hojas (`vU.w` = 3) va a un tercio.
- La niebla (`Luz.vol`) se calcula a un cuarto de resolución con 14 pasos y lee el mapa de sombras. `uMx` es lo máximo que puede tapar: sin ese tope, en primera persona se borraba la cuadra entera.
- Las sombras se cambian en `THREE.ShaderChunk.shadowmap_pars_fragment` antes de compilar: 5 lecturas para saber qué tan lejos está lo que tapa y 10 para el borde. Son menos que las 17 de antes.
- El espejo de la calle (`Manejo.mirror`) ahora se prende también cerca del agua (`Luz.cerca`).

## Malabarista, Curandera y oficios (v63)
- `clases2.js`: las dos clases usan los tipos de habilidad de siempre. Las clavas en el aire (`Mala.tick`) se ven en vos y en los demás, y se esconden al pegar.
- `oficios.js`: `OFI` son los datos y `Ofi.J.clave` cada minijuego (`arma`, `paso`, `dibuja`, `baja`, `mueve`, `sube`, `tecla`). Se dibuja en la capa 2D con medidas propias (720x400, o 400x540 en vertical), así que no depende de la calidad.
- Misma semilla, misma partida: mano a mano con invitación `o` (código `azar.oficio`). Presencia: `os` puntaje en vivo, `of` lo de hoy.
- Pagan a propósito menos que pelear. Con los seis en oro: 5% de experiencia.
- Medallas calibradas con un jugador automático de cuatro niveles de habilidad, no con gente. Si resultan fáciles o difíciles, se tocan en `md`.

## Fluidez y Nueva Córdoba (v64)
- `rinde.js`: antes se dibujaba sin límite (hasta 180 cuadros en un monitor rápido) y a resolución Retina completa, con la placa siempre al 100%. Ahora `loop` saltea pasadas del monitor hasta quedar cerca de 60 y `Rinde.ver` mueve la resolución de la ciudad cada segundo y medio según el tiempo real de la placa (`EXT_disjoint_timer_query_webgl2`) o, si no está, según los cuadros perdidos. La capa de textos queda aparte y siempre nítida.
- Si la ventana pierde el foco baja a 30. El espejo de la calle se dibuja un cuadro sí y uno no, a 42% de resolución.
- `nuevacba.js`: ubicación tomada del mapa (OpenStreetMap) y formas miradas en fotos. No está a escala: se reemplazan las manzanas `NBX` y el borde oeste del parque. La Yrigoyen baja por x=-16 desde el Olmos y corta la manzana 0,4 en diagonal hasta la Plaza España.
- Los monumentos usan `mono()` (solid con `nd`): `In.spot` no les cuelga locales. El Shopping El Patio entra por el Olmos.
- Para sumar otra manzana real: una función en `NBX['i,j']`.

## Apuntar, tirar y cubrirse (v66)
- `mira.js`: con click derecho la cámara va al hombro. `Mira.rayo` busca qué toca el centro de la pantalla y `Mira.boca` si el arma llega hasta ahí (y si no, se asoma a un costado). `Armas.aim` lo usa cuando estás apuntando; sin apuntar sigue eligiendo solo, como siempre.
- Los sólidos bajos (`low`) tapan hasta 1,15 m: se tira por arriba y sirven de parapeto. `Mira.parapeto` te agacha solo si estás quieto, pegado a algo y del otro lado hay alguien. `hurtMe` frena los tiros de los que disparan si estás a cubierto o hay una pared en el medio.
- Sin fierro se tira con la gomera (código 20 en `ax`); las clases que pegan de lejos usan su propio tiro. A la cabeza es crítico seguro.
- El fierro ya no cuelga de la mano: `Armas.post` lo pone adelante del hombro y `Rig.agarra` lleva las dos manos.
- `body.mira` esconde el menú en el teléfono y muestra el botón de Fuego. Los botones sueltos con clase `pn` necesitan `pointer-events:auto` (el de primera persona no se podía tocar por eso).
- `CO` (el cono del cohete) no existía desde la v50 y la bazuca tiraba error en cada disparo.

## Tiros de verdad y barrio contra barrio (v68)
- `tiros.js`: todo tiro pasa por `Armas.show`. Balas, fogonazo, humo, casquillos y agujeros salen de grupos fijos (`toma`). `Tiros.bal=1` mientras se calcula el daño de una bala: apaga las estrellas, los puntos de color, el freno del juego (`HS`) y el sonido de golpe de siempre. El fogonazo usa prestada la luz `warm` ese cuadro: agregar otra luz obligaría a recompilar todos los materiales.
- Un toque, un tiro: `Mira.held` es un setter que deja `tq` (un tiro pendiente por 0,2 s). Solo la metra mira si sigue apretado. En compu la mira no tiene imán; en el teléfono, poco.
- La escopeta apuntando son ocho rayos (`Mira.perdi`): el daño depende de cuántos pegan.
- `bvb.js`: el que arma la partida lleva pintura y bots y los manda por presencia (`bb`, k `h`); los demás mandan equipo y daño hecho (`g`, acumulado por blanco). Cada uno se descuenta su propia vida. Durante la partida `mobs` tiene solo a los rivales y los enemigos de la ciudad esperan en `S.mobs`.
- Todos tienen 100 de vida y el daño no mira el nivel (`Bvb.pega`).

## Fierro en mano (v69)
- Pedido de Luciano: el click derecho no apunta más, gira la cámara como siempre. `Mira.tecla` (N, el botón de la barra o el del teléfono) saca y guarda el fierro. Afuera, el mouse mira y el click izquierdo tira, en tercera y en primera persona (`Mira.on` con `Primera.on`: la cámara es la de Primera, el rayo y el gatillo los de Mira, y `Primera.look` recibe el movimiento).
- Sin fierro no se tira: se fue la gomera. Los poderes sin fierro en la mano eligen solos, como antes.
- `Primera.tick` soltaba el mouse en cada cuadro en tercera persona: por eso se veía el puntero al apuntar. Ahora no lo suelta si `Mira.on`. Si el navegador lo suelta (Escape), el fierro se guarda.
- `Mira.funda` cuelga el fierro guardado de la cintura o la espalda. `FIE.E` son las escalas en la mano para que midan lo de verdad (1 metro = 1,54).
- Con el fierro afuera no hay números de daño ni carteles (`Mira.nn`, `num`). Queda la cruz de acierto y la barra de vida.

## Fierros de verdad y explosiones (v70)
- `armas3d.js` (`A3`): modelos cortados de perfiles con bisel, en `MeshStandardMaterial` con un reflejo propio hecho al arrancar (no usa `scene.environment`, así no cambia nada más). El origen es el centro del puño. Reemplaza `FIE.make`; `FIE.P[k].p` es dónde va en primera persona y `t` la punta del caño.
- Agarre: `A3.H[k]` dice dónde y cómo va cada mano (centro, eje del hueco del puño y hacia dónde van los nudillos). `A3.va` resuelve el brazo y después la muñeca, así la mano envuelve el fierro. Se usa igual de afuera (`A3.agarra`, después de `Rig.all`, colgado del hombro real) y en primera persona (`FIE.cam`).
- El cuerpo se pone de costado (`A3.B[k].th`) para que el brazo de adelante llegue: los brazos son cortos y sin eso el fierro quedaba flotando.
- `A3.mueve`: corredera, bomba y cargador, según el tiempo desde el tiro (`a.mgts`) y la recarga.
- `Tiros.explota` reemplaza `Armas.fx`: grupos fijos `F` (fuego), `E` (escombros) y `K` (manchas).

## Física con peso (v71)
- `fisica3.js` (`Fis3`): `auto` reemplaza la cuenta de `stepCar`. La verdad son `d.vx` y `d.vz`; `d.v` se recalcula cada cuadro y `d.v3` guarda la última para notar si otro archivo la cambió (atropellar, pinchadura). Límite de goma `G = g*2+14`: el volante no puede pedir más que eso, salvo con freno de mano. Topes y pique quedaron iguales para no tocar las carreras.
- `choque` da impulso, giro, ruido y `abolla`, que hunde los vértices cerca del golpe en una copia propia del auto. Se arregla al rehacer el auto (cambiarlo o tunearlo). No se guarda ni viaja a los demás.
- `transito`: el auto de la calle frena (`a.wait`) y pierde vida como con un tiro. En carreras no hay choque con el tránsito.
- `susp`: resorte y amortiguador para cabeceo, rolido y altura, para todos los autos con `o.b`.
- `pares`: cosas contra cosas con la caja que las envuelve (no es exacto si están muy giradas). `b.so` es en qué está apoyada; si eso se mueve, se despierta.
- Tránsito y estacionados: más detalle en `Manejo.low`; el tránsito usa la pintura con reflejo (`Manejo.mat` ahora sirve para instancias). Bolsas `G.bol` y charcos `G.cha`.

## Luz y materiales (v72)
- `luz3.js` (`L3`): los seis faroles más cercanos se calculan por píxel dentro de los trozos de sombreado de three (`lights_fragment_end`), así alumbran todo lo que recibe luz sin sumar luces de la escena. Los uniformes son arreglos compartidos. De día valen cero.
- `OPT.cine` (Opciones, Dibujo): Cine es luz continua, línea fina y bordes suavizados al final (FXAA). Historieta es el dibujo de antes.
- Sombras de la gente: el reflejo de la calle se dibujaba primero, con la gente escondida, y se quedaba con el pedido de rehacer la sombra. `Manejo.sec` ahora guarda y devuelve `needsUpdate`.
- `mate3.js` (`M3`): dibuja de nuevo las texturas de frentes, vereda, calle, pasto y azotea, con su relieve. Va después de `urbeTinta.js` y no usa `RND()`, así el mapa sale igual. El material `vid` y las ventanas siguen la mirada adentro de un cuarto (`cuarto`): no hay objetos, es una cuenta por píxel. El ladrillo también.
- `aU` va como `flat varying`: interpolado daba 7,9999 en vez de 8 y salían puntitos.
- `G.copa` reemplaza las bolas grandes de hojas; el borde se recorta en el sombreado. Los charcos usan `charca`, aparte del agua del río.
- En Baja no corre nada de esto, salvo los dibujos nuevos.

## Cuerpos con peso (v73)
- `peso.js` (`Peso`): `stepPlayer` ya no mueve de golpe, usa una velocidad que llega a la pedida. Ritmos: arrancar 10, frenar 13, media vuelta 8; 18 con el fierro en la mano y 24 cuando va solo por un camino, para no pasarse de los puntos. De corrida completa frena en unos 35 cm.
- La inclinación la hace `rig.js` con la aceleración real, por eso alcanza con mover distinto.
- `Peso.gente`: choque de hombros con la gente de la vereda. La ronda de cada uno no cambia: el empujón es un desvío (`a.sx`, `a.sz`) que vuelve solo.

## Vidrios y chapa (v74)
- `mate3.js`: `cris` (vidrio de auto) y `liso` (sin relieve) son tipos nuevos de `aU.w` (48 y 16). `Manejo.poste` los usa para los estacionados. Carteles y afiches van sin relieve.
- El brillito metálico de la pintura (`Manejo.mat`) hacía rayas en caras alineadas con los ejes: se corre un poco según la normal y es más tenue.

## Lompas anchos (v75)
- Pedido de Luciano: nada de chupín, todo holgado estilo oxford. `Lompa` (persona.js) ensancha los modelos que ya había hasta un ancho por altura (`W`), para `ancho`, `jog`, `chupin`, `roto` y `uni`. Las claves guardadas no cambian; en las tiendas `chupin` ahora se llama Pantalón recto.
- El jogging termina más arriba (`y` comprimida abajo) para que el puño no atraviese la zapatilla.

## Materiales de la gente (v77)
- `piel.js` (`PIEL`): cada vértice trae de qué está hecho (`mq`: material + 16 por parte del cuerpo). `persona.js` lo pega en `junta` y el sombreado lo usa. Ya no se adivina la piel por el color.
- `n3` sale de una textura (`PIEL.ruido`, una lectura) en vez de ocho cuentas por llamada: con más detalle, la gente cuesta menos que antes.
- Las rayitas negras de pliegue de la ropa no se dibujan en Cine: ahora hay pliegues en la normal (`plg`), más fuertes en codo, puño, rodilla, ruedo y cintura.
- El iris trae su centro y su radio en `pt` para dibujar pupila y brillo.

## Carrocerías (v77)
- `coche.js` (`Coche`): el auto es una cáscara. `tira` sigue el perfil de `CHP` de lado a lado y los costados son una red por columnas, con el pasarruedas incluido. Tres detalles: 1 el que manejás, 0 de cerca, -1 de lejos. Medidas, choques y tuneo no cambian.
- Los estacionados dejaron de estar pegados a la malla de la ciudad: son instancias por sector (`Coche.planta`) y comparten geometría y material con el tránsito (`Coche.junto`, `Coche.mat`). Van en `Urbe.sec` con `lo` (cerca y lejos).
- La ciudad guarda normales y colores empaquetados (`Urbe.mesh`). Entre las dos cosas, la ciudad pasó de 7,9 a 6,5 millones de vértices y cada uno pesa menos.
- `Fis3.abolla`: hundimiento liso; la normal se inclina con la pendiente en vez de recalcular la malla.

## Tiros, vidrios e interiores (v78)
- `golpes3.js` (`Gol3`): `zona` dice qué parte tocó la mira, `da` empuja los resortes del cuerpo, `mancha` guarda hasta tres marcas por persona (`PIEL.her`). Las vidrieras de `mate3.js` van en `W.vit`: se rajan, estallan y se arreglan a los 80 s si estás lejos.
- El destello de golpe y de mareo va al 30 % en Cine: con la piel nueva dejaba al muñeco blanco.
- `int3.js` (`Int3`): cada mancha de luz del piso (`pool`) anota una lámpara y las seis más cercanas usan los mismos lugares que los faroles de `L3`. Un ambiente sin manchas recibe lámparas en grilla (`falta`), menos la terraza.
- Cada interior es una sola malla con el material de la ciudad (`Int3.junta`), que se tira al salir. Tipos nuevos en `aU.w`: 32 madera de mueble, 64 tablas, 128 cerámica. La madera se reconoce por color marrón (`tipo`), también en la ciudad.
- `cube` con `glow` ahora tiene tapa: oscura si es lámpara colgada, color si no.
- `luz3.js`: la suma de lámparas se comprime para que varias juntas no laven la imagen.

## La calle viva (v79)
- `vereda.js` (`Vere`): cada persona de `LIFE.A.ped` puede dejar un rato su ronda (`a.q`, con `k`: banco, charla, pausa, cruza, para, sube, vuelve, agacha, manos) y después vuelve. `LIFE.tick` le pregunta a `Vere.ped` y, si hay respuesta, usa esa posición en vez de la ronda. `Vere.suelta` libera asiento y lugar siempre.
- `Vere.susto` se llama desde `Armas.show` y `Tiros.explota`: corren (`a.mv`, `a.mt`) o se agachan.
- `Vere.junta` trae cerca a los que quedaron lejos, donde no se ven: misma cantidad de gente y autos, más densidad.
- Las rondas de autos fallaban en casi toda la ciudad por los estacionados (31 de 303). Con radio 15,1 y medio ancho 0,88 hay unas 260.
- `Bondi`: uno solo, sobre la ronda de la parada más cercana. Los autos lo ven porque entra en `Vere.C`; no se ponen autos en las manzanas de al lado. Si se traba 5 s, pasa.
- No confundir con `calle.js`, que es la calle compartida entre jugadores.
- v80: las hojas (`vU.w` 3) se recortan hasta 2,4 m más cerca del jugador que el resto, para que la copa no lo tape cuando está justo abajo.

## Personajes ilustrados otra vez, saltos y fluidez (v81)
- El modo Cine les había sacado a las personas la tinta, la sombra neta y las rayas de pliegue, y quedaban como muñecos inflados. Ahora la ciudad sigue en Cine y la gente vuelve a ser ilustración: `perGrad` (dos tonos propios), contorno entero (`L3.th` 1), rayas de pliegue visibles. No volver a suavizarlas.
- `Lompa.ho` baja y mete el hombro para que la manga nazca del torso.
- `salta.js` (`Salta`): altura real sobre ruedas. `mide` lee la altura de cada sólido bajo de lo que está dibujado; `s.car` 1 o 2 es un auto estacionado y usa el perfil `P`. `collide` pasa por `Salta.choca` solo para mí y sobre ruedas. La altura viaja en `yr`.
- `fluido.js` (`Fluido`): `ensayo` crea escondido uno de cada efecto para que los programas se compilen al entrar y `guarda` impide que three los tire. `Gore.fallen` usa el cuerpo que ya caminaba en vez de armar otro, de a uno por cuadro.
- Con armas y explosiones no hay congelado (`HS`) ni cámara lenta, salvo jefes.
- v82: la cámara sigue la altura del salto (`Salta.yc`), `Rinde` baja la resolución un poco antes (86 % del cuadro) para que las peleas no pierdan ritmo en Retina, y el techo de los autos ya no se cruza con el parabrisas.
- v83: `Salta.junta` arma cada cuadro la lista `V` de vehículos cercanos (estacionados, tránsito, el tuyo, los de otros, policía, bondi, trole) como cajas giradas; `saca` empuja, `alto` da la altura y si estás arriba te lleva. `esp` conserva la velocidad mientras se espera contra el borde subiendo. A pie se usa la misma lista sin tu auto ni los estacionados (esos ya chocan). Los autos y el bondi no frenan por vos si estás en el aire o en un techo.

## Que no caliente (v84)
- `fresco.js` (`Fresco`): `Rinde` subía la nitidez hasta usar el 86 % del cuadro y prendía los ventiladores. Ahora el techo es 56 % de un cuadro de 60 (`TOPE`) y solo sube por debajo de 36 % (`SUBE`), siempre contra 16,7 ms aunque vaya a 30.
- `Fresco.lim`: 60 jugando, 30 quieto diez segundos, en el título o con una ventana abierta, 20 sin foco. `frame` recorta el paso a 50 ms, así que no bajar de 20 o el juego va en cámara lenta.
- El espejo del piso se redibuja uno de cada tres cuadros (dos en auto) y más chico; el reflejo de los autos, tres veces menos a pie.

## Batería baja (v85)
- Con menos de 20 % y sin enchufar, Chrome entrega 30 cuadros por segundo a cualquier página. `Rinde.iv` estaba topeado en 17 ms, así que parecía que se perdían todos los cuadros y `Rinde.ver` bajaba la nitidez sin motivo. Ahora `Rinde.ivr` guarda el ritmo real y, si la placa tarda menos de 12 ms, el tope es del navegador: `iv` pasa a 33 y no se castiga la nitidez.

## Combate vivo (v86)
- `marcas.js` (`Marca`): reemplaza `ring(...,fill)` y `lane` cuando el color es de peligro. Un solo `ShaderMaterial` (redondo, gajo o carril) y un grupo fijo de 30. Si el aviso nace en la posición exacta de un enemigo, es un gajo que lo sigue: el golpe de cerca se zafa corriéndose al costado (`hurtMe` en vivo.js mira el ángulo).
- `roto.js` (`Roto.de(tipo,...)`): pedazos por material con seis `InstancedMesh`. Las formas nuevas van en `D`.
- `vivo.js` (`Vivo`): `V` empujón del jugador, `E` estado (hielo, agarre, suelo), `m.ma` maña del enemigo. En la calle entra por `stepMobs` y en las raids por `towerHost`, siempre contra el jugador local. El hielo de raid viaja como `aoe` tipo 2. `Vivo.gt` separa las mañas entre sí: nunca vienen dos juntas.
- Espacio: pega si hay alguien a tiro y salta si no. En primera persona o con el fierro en la mano siempre salta. El salto a pie usa los perfiles de `Salta`.
- `raton.js`: `OPT.ml` 0 (de fábrica) no traba el puntero, porque trabarlo muestra el aviso del navegador y cambiaba la sensibilidad al hacer click.
- Reposo frío: las poses por clase quietas están en `rig.js` (arms) y `actors.js`.
- `Olas.sp` ahora es una lista: un parlante por nivel.

## Cómic punk, arsenal y autos que se rompen (v87)
- `punk.js` (`Punk`, `OPT.pk`): se monta encima de luz3 y sombra. `URB` va en el shader de la ciudad antes del último `<opaque_fragment>`; `comp` cambia números del pase final por el uniforme `uPk`. La bruma y los planos de luz van después de la gradación de `Som`.
- `tribal.js` (`Trib`): interfaz. El estilo se agrega al final del body porque los de index.html también están en el body y con igual peso ganaban. Los diales usan `--p` registrada con `@property`.
- `arsenal.js`: `ARM[n].k` sigue siendo la familia (0 a 3) que indexa todo; `x` es el tipo de tiro y `A3.N[n]` el modelo. En la red, el último valor de `ax` es el índice en `AK`. `Suelto`: 40 tirar, 41 levantar. `P.ar.ca` guarda los que están en el piso para devolverlos.
- Agarres: la izquierda sostiene por abajo (`A3.H[k].l` con y casi horizontal) y la derecha usa la mano `indice`.
- `chapa.js` (`Chapa`): un auto sano es una instancia; al primer golpe se esconde esa instancia (`Coche.I`) y se pone un doble con chapa propia. `P.cv` es la vida del auto propio.
- `habitaculo.js` (`Hab`): interior compartido entre la vista de afuera y la primera persona. La carrocería era maciza hasta las ventanas: se le sacan los triángulos de arriba. La cámara se calculaba con el auto del cuadro anterior; ahora se acomoda antes.
- `correr.js`: `Correr` (mantener Shift) y `Ojos`, que le da a cada movimiento su cámara y sus brazos en primera persona. Todo movimiento nuevo tiene que tener su caso en `Ojos.cual` y `Ojos.cam`.
- `cosas.js`: lo que cae al piso tiene forma de lo que es.

## v88: escala, autos nuevos, equipo de sonido y física de choque
- `alto.js` estira 1.42 todo lo que está arriba de 1 m al armar la malla, así no hay que tocar cada edificio. Los choques son en planta y no cambian.
- Un solo auto en nivel 15 (el básico). Los demás vuelven a sus niveles y se suman El Palito (20) y El Corsario (25), diseños propios sin marca.
- `equipo.js`: la radio del auto pasa por una cadena de saturación según el equipo comprado. YouTube no se puede distorsionar porque su reproductor no expone el sonido.
- `fisica4.js`: el auto estacionado que se mueve sale de la grilla de choques y vuelve a entrar donde frena; al reponerse vuelve a su lugar. Cada jugador lo ve en su máquina, no viaja por la red.
- El vuelco usa el mismo giro que los saltos de rampa (`Ram.put` y `Ram.seat`), así los ocupantes y la cámara de adentro giran con el auto.
- El muñeco de trapo tiene piso propio por punto (`R.fl`) y no gana velocidad cuando ese piso aparece de golpe.

## v89: fierros de barrio, manos nuevas, puntero, choques exactos y agua
- Los diez fierros conservan su nombre interno (lo comprado sigue valiendo) y cambian nombre, modelo y tiro en `turros.js`. Los tiros especiales viejos quedan en `arsenal.js` sin uso.
- Manos de primera persona: un campo de distancias hecho con cápsulas, mallado con redes de superficie y pegado al fierro. Sin huesos ni cinemática: no se pueden desencajar. Hay una por agarre y se guarda.
- `puntero.js` es el único que pide y suelta la traba del mouse. Si la suelta el juego, el navegador la vuelve a dar sin cartel; si la suelta Escape, hace falta un click.
- `choque3.js` reemplaza la grilla por cajas giradas (SAT) con el tamaño dibujado del auto. La grilla sigue para la gente y la inteligencia de la calle.
- El lago abre su zona de choque y `Agua.prof` dice la profundidad. La superficie es opaca, así que lo que baja queda tapado sin hacer un pozo.

## v90: sin rol, rueda de acciones y dealer
- `libre.js` deja P.lvl fijo en el máximo en vez de sacar cada control de nivel (hay más de cien). El nivel viejo queda en P.lvO. `calc` usa siempre la cuenta pareja que ya tenía el modo aguante.
- El equipo se sigue viendo puesto pero no suma. Los precios de fierros y autos suben porque las recompensas ahora son las del nivel máximo.
- Teclas: `Teclas.NU` traduce las de fábrica a las nuevas. Una función con '' no tiene tecla. Lo que cada uno cambió a mano se respeta.
- Auto robado: por dentro reemplaza a P.car y guarda el tuyo en P.afa. Se devuelve solo al alejarse o al venderlo.
- Mercadería, precios y barrios son inventados. No hay nada sobre cómo se hace ni marcas reales.

## v91: ropa rocha, camionetas y calle argentina
- `rocha.js` hace las piezas nuevas (cuello de chomba, cierre, tiras, resortes) midiendo la prenda que ya existe, así sirven para las cuatro contexturas sin modelos nuevos.
- La Jailú y La Maroca son diseños propios, sin marca ni escudo. La caja se dibuja encima de la carrocería cerrada.
- Pasacalles: una sola malla con un atlas de doce telas, dos caras para que se lean de los dos lados.

## v92: casa, fumar, golpes de mano, rueda del mouse y guiño

- **Golpes con arma de mano (palazo.js).** Antes se animaba el brazo y el arma iba clavada en el puño. Ahora cada golpe es el camino del mango y de la punta, y los brazos lo siguen con IK. Arranca desde donde estaba el arma, así los golpes se encadenan. Primera persona tiene sus propios caminos, pensados para que el arma cruce la pantalla y la mano no la tape. El daño y los tiempos no cambiaron: el impacto cae en .46 del golpe.
- **La estela** sale de por dónde pasó la punta. Reemplaza al arco dibujado en los golpes cortos.
- **Fumar (pitada.js).** `use('pucho')` no ponía la pose, por eso no se veía nada. Ahora todo uso pasa por `Pitada.prende`. Caminando, manejando o sentado, el pucho queda en la boca. Primera persona usa el clip `fumar1`.
- **Casa (muebles.js).** `P.mc.m` pasó de `[cuál, x, z, giro]` a `[cuál, x, z, giro, altura, variante]`; lo viejo sigue sirviendo. Los muebles nuevos van al final de `MUE`: el índice se guarda en la partida, no reordenar. `nu:1` son medidas reales; los de antes se estiran con alto.js.
- **Colgá tu imagen:** queda en `docta.cuadros`, en ese navegador. No se manda a nadie; los amigos ven una pintura del juego en su lugar.
- **Equipo de música:** usa el mismo reproductor oficial de YouTube del parlante, siempre a la vista. El nivel (`P.mc.eq`) cambia el volumen y el modelo.
- **Lámparas y techo de los interiores:** solo se ven desde adentro. De arriba flotaban como conos negros.
- **Rueda del mouse:** zoom en tercera persona; apuntando o en primera persona, arma. Con Shift siempre es arma.

## v93: zona oscura

- **Cinemáticas (noir.js, noir2.js).** El blanco, negro y rojo es un agregado al último shader de la imagen, no una copia de la escena. Cada toma arma a sus actores en la ciudad de verdad. La red y el guardado siguen usando el lugar donde estaba el jugador. `P.cn` guarda las vistas.
- **Música de las escenas:** generada en vivo por `Partitura`. No hay grabaciones.
- **Noche (crudo.js):** mismo shader, `uNd`. Oscurece lo que no tiene luz propia y deja un resto alrededor del jugador. `Cielo.h` alarga la noche a dos tercios del día y sale de la hora del reloj, así todos ven lo mismo.
- **Emboscada:** hace falta ser de noche, a pie, a más de 11,5 m de un farol y fuera de zona segura, entre 13 y 27 segundos. Descanso de casi tres minutos entre una y otra. Lo robado vuelve si lo bajás.
- **Nombres:** los de la calle salen de listas inventadas y dependen del enemigo, no del jugador.
- **Misiones de siempre:** cambian título y descripción, no lo que hay que hacer, para no romper partidas.
- **Interfaz:** clase `lim` en body. Se apaga en Opciones, igual que la noche oscura.

## v94: portada, manos en el volante y autos usados

- **Manos en el volante (tablero.js):** el brazo copiado del personaje doblaba mal la muñeca. Ahora cada mano es una pieza rígida cerrada sobre el aro, hecha con `Mano1`, y el antebrazo es otra que busca el codo. A los 80 grados suelta y vuelve a tomar.
- **Portada (portada.js):** busca una pared real de la calle y apoya ahí al personaje. Usa el mismo revelado que las cinemáticas. Al crear personaje entra color para poder elegir.
- **Autos:** se venden a poco más de la mitad del precio, menos si están chocados. Piden confirmar con un segundo toque.
- **Menú "Más":** con la pantalla limpia se escondía al bajar el mouse. Queda a la vista mientras esté abierto o el mouse encima.

## v95: consecuencias

- **Heridos (herida.js):** para el juego el enemigo ya está muerto cuando cae (misiones, plata, conteos). Lo que sigue es el cuerpo: el mismo muñeco con peso de `Rig.trapo`, con fuerzas que hacen de músculos y se apagan solas. Así no hay que tocar la pelea ni la red.
- **Nada se desmembra con tiros.** Solo explosiones (`k==3`).
- **Caras:** cuatro puntos por persona en el shader de la piel; hinchan o hunden y tiñen de violeta. No se clona ninguna malla.
- **Ambulancia:** usa las calles de los patrulleros (`Vial`). A los médicos no se les puede pegar. Una por vez.
- **Civiles:** solo gente adulta sin nombre de la vereda, igual que antes. Los vecinos con nombre y los animales quedan afuera.
- **Sonido de las cinemáticas:** volumen propio; se bajan a cero los canales del juego y el reproductor, y vuelven al terminar.
- **WIN.club** estaba pisado por el ring. El ring ahora es `WIN.ring`.
- **Interfaz:** lo que cambia solo (distancias) ya no la hace aparecer. Esc la muestra cuatro segundos.

## v97: a las piñas y tus armas

- **Puños (pinas.js):** cada golpe es el camino de las dos manos más la cadera; el esqueleto resuelve los brazos después (`Rig.agarra`). `P.pu` dice si el arma de mano está guardada. El daño sigue pasando por `hitMob`.
- **Agarrado de la ropa:** solo enemigos comunes con menos de la mitad de la vida. Dura dos segundos y se corta si rodás o caés.
- **Corrida:** el ciclo del paso pasó de 3 a 4,5 metros. Los pies siguen pisando donde corresponde porque la fase sale de la distancia recorrida.
- **Arranque:** `boot.py` prueba la portada con partidas guardadas con arma antes de publicar. El error de v94 (portada con arma equipada) no lo veía ninguna prueba.

## v98: alquileres, perros bravos y remera suelta
- `alquiler.js`: cuatro edificios al final de `EDI` (el índice viaja por la red, no reordenar). El departamento reusa la casa: `P.mc` apunta a `P.dq[i].c` mientras estás adentro y `P.mc0` guarda la casa propia. `Alq.suelta()` corre cada cuadro afuera, así una partida cerrada adentro se ordena sola al cargar.
- La semana corre en tiempo real. Si vence no se pierden los muebles: se paga y se vuelve a entrar.
- `bravos.js`: el perro de la calle mantiene su Actor para la pelea y muestra un `Bicho` adentro. Colmillos y pinches se ubican midiendo el modelo.
- La estampa por defecto (una X) se dejó de dibujar. `P.rem` decide si la remera va adentro (`look.mt`).

## v99: ambulancia y piñas en primera persona
- `ambulancia.js` pisa el auto, la camilla y el recorrido de `Ambu` (herida.js). El herido se fija con `A.cam`: los puntos del trapo se escriben en el espacio de la camilla, así cuerpo y camilla son una sola cosa. El centro del cuerpo sale de esos puntos (`Ambu.centro`), no de la raíz, que puede quedar a metros.
- `pinas1.js`: golpes en primera persona por cuadros clave, con el impacto en .42 igual que el cuerpo. `Pinas.sin` apaga la versión anterior.

## v100: lo tuyo
- `propia.js`: `P.mia.f` (fierro) y `P.mia.b` (faca o nudillera). `ARM.mia` no entra en `AK` a propósito: así no aparece en venta ni corre los índices que viajan por la red. Los demás jugadores lo ven como una pistola común.
- El arma de mano usa la pelea a puños (`P.pu`) y cuelga de la muñeca; `Primera.arms` la saca antes de copiar los brazos para que no quede duplicada.
- Los grabados son dibujos generados con semilla, sin imágenes de nadie.

## v101: soltura
- `soltura.js` es la última capa de `Rig.one`: resortes por actor en `A.rg.so`. No toca piernas (los pies ya están clavados) y se apaga en golpes, asientos, motos y heridos. En el skate usa `tabla`.
- El agarre se dibuja en `Crudo.poseG`, llamado desde esa última capa. Antes se pisaba con la animación común y los brazos saltaban.
- Los cuerpos duran 70 segundos en la calle y 14 en las raids. Se van antes si te alejás.

## v102: gente de verdad
- `carnal.js` va última. Achica la cabeza (`Forma.cab*=.88`), las manos y el hombro, ensancha el cuello y da una talla de base (`_m`, `_f` en `Rostro.T`) a quien no eligió una cara dura.
- `Carnal.p` achica ojos, ojeras y cejas alrededor de cada ojo y acerca las orejas. Vale para la cabeza y para los gestos.
- La gente se marca en el canal alfa con .5 (los neones usan 0). El pase final lee esa marca y ahí no escalona la luz, no raya y afina la tinta.
- Fumar sentado: clip `fumarS`, los mismos brazos con las piernas como estaban.

## v103: balcón y las pesadas
- `balcon.js`: el balcón se arma en la ciudad real, pegado al frente del edificio (`Balcon.B[i].H` de altura), con su propio mapa de choques y zona segura. `Salta.piso` devuelve esa altura. Si algo te lleva a otro lado, `lejos()` lo desarma.
- `enganche.js`: `P.eg` guarda cuánto estás enganchado. Ficción, sin mostrar ni explicar consumo: corte a negro o un gesto. Siempre termina costando (bajón, abstinencia, descompensación) y hay salida con Nelly.

## v104: motos
- `dosruedas.js`: cinco motos en `CARS` con `mo`, mismo manejo que los autos (`Fis3.auto`) y caja de choque angosta. `CHP[k]` lleva medidas mínimas para cámaras y marcas.
- El modelo va entero en `o.b`; `Dos.monta` copia esa inclinación al cuerpo y lleva manos y pies a su lugar. `Dos.ojos` es la cámara de adentro: esconde solo la cabeza.
- No usan el taller de tuneo; se pintan desde la ventana de Don Cacho.

## v105: changas de barrio y Villa El Charco
- `villa.js`: la manzana -5,6 del mapa. Pasillos de 1,7 con el centro en medio de celda, así `findPath` también pasa. `Villa.P` son los lugares con nombre.
- `changas.js`: todo lo que se logra es un bit de `S.b`. Viaja en `cg` y se suma entre los de la banda, así nadie pisa lo del otro. Los campanas se mueven por el reloj.
- El vehículo ajeno usa `me.drive.rc=2` con `cg:1`: no toca los autos propios. `v` guarda dónde quedó y `vs` quién lo movió último.
- El Charco tiene vecinos y comedor: los que afanan son cuatro, no el barrio.

## v106: aguantadero amueblable y compraventa
- `guarida.js`: los muebles del aguantadero viven en `P.dq.ag` y adentro `P.mc` apunta ahí (igual que los departamentos). `Hogar.pone` dibuja los muebles en los tres lugares. `Guari.fx` son los choques de lo fijo. Entre los de la banda gana el último que movió algo (hora en `mh[4]`).
- `compraventa.js`: `P.cos` son las cosas sueltas; precios por día con `Dia.day()`, regateo en `P.cvt`.

## v107: ataques nuevos del grafitero

`aerosol.js` suma tres poderes al final de `CLASSES.grafitero.sk` (al final, porque las mejoras y la barra guardan el índice). El soplete dibuja las llamas con sprites reciclados, hasta 34. Los jefes no quedan ciegos: se frenan dos segundos.

## v108: la marcha

`marcha.js` reemplaza el paso inventado de `rig.js` por curvas de cadera, rodilla y pie para caminar, trotar y correr, mezcladas según la velocidad. Los brazos estaban en fase con la pierna del mismo lado: corregido. `herida.js` (Corrida), `soltura.js` y `deforme.js` ya no suman inclinación ni braceo encima de la corrida.

## v109: motos, caras y brazos

`motos.js` trae el modelo de las cinco (plásticos inflados desde su contorno, caños curvos) y `dosruedas.js` la postura, el cordón, los golpes y la caída. En `fisica3.js` las motos doblan según la inclinación y no derrapan. `deforme.js` baja la exageración de las caras y `marcha.js` mide el torso para que el brazo quede afuera. Se sacó la mano en el bolsillo.

## v110: armas propias, garaje y primera persona sobre ruedas

`orfebre.js` reemplaza los modelos de `propia.js`: contornos redondeados, cuñas para las hojas, materiales por acabado y grabado recortado con la forma de la pieza. `garaje.js` guarda los vehículos que no usás en `P.gar`, cada uno con su lugar y sus golpes. En `primera.js`, sobre ruedas la cámara va en la cabeza del cuerpo real y el ángulo casi no se abre. `dosruedas.js` cierra el puño alrededor del manubrio.

## v111: captura de movimiento y rampas sólidas

`marcha.js` usa tres tomas de la base de captura de movimiento de la Universidad Carnegie Mellon (mocap.cs.cmu.edu, NSF EIA-0196217), de uso libre, recortadas a un ciclo y guardadas como armónicos. `carnal.js` empareja la botamanga. `rampas.js` da altura a las curvas de la plaza y frena al que entra de costado.

## v112: balcón y venta de lo peor

`rig.js` tomaba cualquier altura como estar en el aire; ahora pregunta si hay piso. `balcon.js` sincroniza la altura con `Vivo`, separa la cámara de la pared y limpia la vuelta al departamento. `peores.js` compara mochila y depósito con lo puesto, vende con el precio del kiosco y guarda la última venta para deshacerla.

## v113: pareja, hijos y cuerpos de acá

`pareja.js` suma tres historias a `CAPS` con final "juntos" o "amigos" y guarda la relación en `P.pa`. Lo íntimo es un fundido a negro. Los chicos solo existen adentro de la casa, nadie los puede atacar y la fiebre siempre termina bien. `cuerpos.js` cambia la base del torso, define siete tipos con su postura y reemplaza las formas de los enemigos.

## v114: personas de MakeHuman

Las cabezas, las manos y el ancho de cada cuerpo salen de MakeHuman (makehumancommunity.org), cuyos modelos se publican con licencia CC0. `carne_d.js` guarda solo los números ya reducidos y `carne.js` reemplaza las piezas en `Mod.pz`: cada prenda se apoya sobre el cuerpo real con su holgura y cada gorra o peinado se corre de la cabeza vieja a la nueva. `dosruedas.js` y `mira.js` usaban el mismo nombre (`A.mg`) para cosas distintas; quedó separado.

## v115: ajuste de ropa sobre los cuerpos nuevos

`Lompa.tf` y `Lompa.ho` ya no abren la botamanga ni la manga cuando la prenda se apoya sobre el cuerpo de MakeHuman.

## v116: ropa sacada del cuerpo, caras limpias y cinemáticas
- `tela.js`: las prendas se recortan de una malla única del cuerpo (brazos y piernas en descanso) y se levantan de la piel. La piel tapada no se dibuja. El esqueleto suma cuatro huesos repetidos medidos desde el torso para que hombro y cadera se doblen bien.
- `carne.js`: cabeza sin triángulos dados vuelta, costura cerrada entre cara y cráneo, cejas, barbas, bigotes, pelo corto, barbijo, lentes, marcas y piercings ubicados por puntos de cada cara.
- `noir.js`, `noir2.js`: el personaje real queda oculto durante toda la escena; textos nuevos; luz roja y zumbido.
- `portada.js`, `index.html`: encuadre vertical y botones táctiles ocultos en el menú.

## v117: cuellos, sisas y tiras
- `tela.js`: escote y sisa son dos huecos de esquina redonda sin saltos entre frente y espalda; el cuello parado crece del mismo borde del escote; las tiras de mochila y funda se generan sobre la prenda.
- `carne.js` y `piel.js`: el cuello de la cabeza se afina adelante y comparte tono con el pecho. La postura adelanta menos la cabeza, porque se metía por encima del escote.

## v118: revólver, pitada, corrida, skate y ropa
- `marcha.js` y `soltura.js`: al correr el codo se abre atrás y se cierra adelante, llega después que el hombro, y el hombro va y viene con el brazo.
- `ruedas.js`: en el skate la cadera baja más, el peso va de un canto al otro y los brazos siguen la pose con resorte.
- `carne.js` y `tela.js`: el ruedo se estira en la dirección del muslo; el pantalón que tapa la remera no se dibuja. El cuello parado deja lugar a la nuca.
- `pitada.js`, `mira.js`, `noir2.js`: cigarrillo de tamaño real en la boca, revólver metido en la cintura e intro reescrita.
- `pistola.js`: el revólver y la pistola propia se arman por piezas con las herramientas de `orfebre.js`. Se construye una vez por nivel y las demás comparten las formas. Diseño propio, sin marca.
- `zapas.js`: horma única para todo el calzado. La pierna se corta donde la tapa el zapato y la botamanga ancha cae por encima.
- `carne.js`: hueso del ruedo, que se corre con el muslo en vez de girar con él. Gesto `mala` (ceño con la boca cerrada) y dientes.
- `tela.js`: corte de cadera y pierna más abajo de la entrepierna, medias con puño.
