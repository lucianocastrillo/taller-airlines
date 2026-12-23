The folder `public/la-docta/` is a new, finished and playable game: "La Docta: Zona Liberada". It is plain HTML and JavaScript with no build step. Read `public/la-docta/README.md` and play it first. Improve it in place: do not rewrite it from zero, and do not delete or change Taller Airlines.

Work through these stages in order, without waiting for me between them. Each one ends playable and published.

## 1. Publish

Vite copies `public/` as is, so the normal deploy should serve it at https://lucianocastrillo.github.io/taller-airlines/la-docta/. Make the type check, tests and lint ignore that folder. Both games must still work after the deploy.

## 2. Real multiplayer and safety net

- Check the published page with two browsers: seeing each other, chat, crew, sharing a drink, duel, wall drawings and one full raid. It uses the Supabase project we already have, on its own channel `la-docta`. If the project is paused, tell me.
- Check the YouTube speaker (`radio.js`, key R) with two browsers and a real video: carried and on the floor, both hear the same song in sync, volume drops with distance, and videos that forbid embedding show a clear message.
- Add automatic journeys: create a character, fight, enter a house, sit in a bar, finish a raid floor, and two players in one raid.

## 3. Combat with weight

- Hit stop of 40 to 90 ms, knockback, screen shake and a distinct sound for light, heavy and critical hits.
- A 3-hit combo per weapon type, with its own animation for bat, chain, board, wrench, spray can and microphone.
- A dodge roll with brief invulnerability and a cooldown, on Shift and on a phone button.
- Every enemy attack is readable before it lands. Shields break after enough hits, dogs leap, motorbikes charge in a line, soldiers take cover.
- Two more skills per class, at levels 12 and 20, and a choice between two upgrades for each skill.
- Done when a level 10 player can beat a group of 4 equal-level enemies by playing well and loses by standing still.

## 4. Graphics

- Real-time shadows, ambient occlusion, bloom on neon and lamps, wet asphalt reflections, and light rain on some nights.
- Better characters: smooth joints, fingers, folds in the baggy clothes, facial expressions, and visible gear for every slot.
- Better city: varied facades, balconies, awnings, cables, posters, litter, traffic, pedestrians and stray dogs. Make La Cañada, the cathedral, Buen Pastor and Parque Sarmiento recognisable.
- Keep the look: cartoon outlines, night, sodium orange and spray teal. No realism.
- Everything heavy depends on the quality option. Target 60 fps on a common laptop at High and 30 fps on a mid-range phone at Low.
- Save before and after screenshots of the same 6 places in `public/la-docta/docs/`.

## 5. Raids

- Each boss gets three phases with its own mechanic, never only more health. El Fisura Mayor must feel enormous.
- Mechanics that need cooperation: two switches at once, carrying an object, reviving a fallen friend. All of them must have a solo version.
- Exclusive loot: one full gear set per raid, with a bonus for wearing 2 and 4 pieces.
- Two new raids: an abandoned hospital in Alta Córdoba, and the stadium in Alberdi against El Coronel's troops. All fictional.
- Normal takes 10 to 25 minutes. Pesada must be hard for a well-geared crew of 3.

## 6. Bigger, livelier city

- Enterable buildings with several floors in Nueva Córdoba and Centro, plus two new neighbourhoods. Follow "Cómo agregar cosas" in the README.
- Street enemies shared between nearby players, reusing how `raid.js` picks one host.
- Random street events: a crew fight, a police raid on a bar, a street rap battle.

## Rules

- For this folder, these instructions win over the agent profile: La Docta is 3D with cartoon outlines, not pixel art, and its interface is in Spanish.
- Texts in Spanish with Córdoba slang. Regional crews are proud and funny, never humiliating.
- Levelling must stay slow: do not make it faster than now.
- Old saved characters must keep working.
- Everything original: no third-party music, logos, characters or brands, and no Taller branding inside this game. Free assets only with a CC0 licence, listed in `CREDITS.md`.
- YouTube only through its official embedded player, visible and at least 200 by 200 pixels. Never hide it, cover it, download from it or block its ads. The songs players choose there are not game assets.
- The running game must never call an AI model.
- Only the public Supabase key may be in the repo, never another secret. Stay inside the free plans.
- Make minor decisions yourself and note them in `public/la-docta/DECISIONS.md`. Ask me only if something costs money, needs a new account, or would delete something.
- After each stage, write three lines in Spanish: what changed, how to try it, and what is left.
