# Pixel style rules

For everything drawn on the canvas or in the interface. The colors are in [palette.ts](./palette.ts); see them all at `#/pieces`.

1. **Light comes from the top left.** Highlight goes on top and left edges, shadow on bottom and right ones. On an isometric block: top face highlight, left face base, right face shadow.
2. **Every object has a dark outline**, one art pixel wide, in `outline`, a cool ink. Never pure black.
3. **Two tones plus a highlight.** Fill with `base`, shade with `shadow`, and keep `highlight` for edges and small shines. All three come from the same ramp.
4. **One art pixel is 2 x 2 CSS pixels.** Draw at 1x on a canvas of half the size and show it at 2x. Positions and sizes are whole art pixels.
5. **No smoothing.** `image-rendering: pixelated` on the canvas, `imageSmoothingEnabled = false` on its context. Canvas paths and `arc()` smooth their edges: use `fillRect` or `drawImage`.
6. **No gradients and no transparency on the canvas.** Where a mix of two colors is needed, alternate their pixels. Only in the art: the interface has flat fills.
7. **No color outside the palette.** Use the ramps of the material you draw: `palette.laminate` for a table, `palette.skin` for a face.
8. **Shadows on the floor** are one flat shape in `dropShadow`, without an outline, to the bottom right of the object.
9. **Blinking lights** use `palette.signal`: `base` is on, `highlight` is its bright center, `shadow` is off. With reduced motion they stay on.
10. **All art is original.** Nothing is copied or traced from another game.

## Interface

Calm and flat: one color per area, no checkerboard, stripes or gradients. Use the roles of `ui`, as `var(--ui-paper)` in CSS.

| Role | Use |
| --- | --- |
| `ink`, `ink-dark` | The page and the frames of panels, and their darker parts |
| `on-ink`, `on-ink-muted` | Text and secondary text on ink |
| `scrim` | What dims the page behind a dialog, or a scene behind text |
| `paper`, `paper-alt`, `border` | Light panels, their alternate areas and the lines between them |
| `text`, `muted-text` | Text and secondary text on paper |
| `muted` | The edge of controls |
| `teal`, `teal-hover` | The only accent: buttons, active states, progress and focus |
| `pending`, `in-progress`, `done`, `blocked` | Status of a step, always with its icon and text |
| `error` | Error text |

- **Contrast:** text has at least 4.5:1 with what is behind it, counting its opacity. Focus rings and the edges of controls have 3:1. `palette.test.ts` checks the pairs in use: add yours there.
- **Coral is only for the logo.** `logoCoral` is for a drawing of the Taller arrow, like the one on the tail of the plane. Never for the interface or other art.
- **DM Sans is for all interface text**, also speech bubbles and the labels of doors: 400 for text, 500 for headings and buttons.
- **Jersey 10, the pixel font, is only for the game title** and the signs and screens in rooms.

## Night

The scene of the first screen uses `palette.night` for the sky, the ground and the buildings. Warm colors are for what is lit (windows, lamps and signal lights) and for luggage.

## Rooms

Walls, floors and furniture are cool grays (`palette.wall`, `palette.floor`, `palette.laminate`, `palette.metal`) with accents in `palette.upholstery.teal`. Warm colors are for what is known by them: plants, luggage, signal lights, the mate, and people.

See every piece at `#/room-art`. Heights are in art pixels above the floor.

| What | Height |
| --- | --- |
| Walls | 68, and 6 thick (`WALL_HEIGHT` and `WALL_THICKNESS` in `src/engine/walls.ts`) |
| Lower part of a wall, with its rail | 21 in the terminal, 20 in the cabin |
| Opening of a door | 42 |
| Signs | from 45 to 63, so one fits over a door |
| Seat | 8 to 11, and 22 to 24 at the top of its back |
| Desk top | 21 |
| Counter top | 26 |

- **Highlight:** the whole top face, plus a line one pixel wide along the top edge of a front face. A shine on a front face is also one pixel wide.
- **Shadow tone:** the whole right face, plus a line one pixel wide under an edge that sticks out or in a seam.
- **The wall along y looks to the right**, so each of its tones is one step darker than on the wall along x.
- **Shadow on the floor:** the base of the piece moved 3 floor units along x and 1 along y.
- **Shadow on a wall:** the silhouette of what hangs there, 2 pixels to the right and 2 down, in `dropShadow`. The engine draws it for a piece with `hung`.
- **Turn a piece, never mirror it.** Mirroring moves the light to the right. `turned` in `src/engine/turned.ts` changes the place of the parts and shades each face again.
- **Text in a room** is drawn with `textPixels` in `src/ui/fonts/pixelFont.ts`: capitals 10 pixels high, in a light color on a dark board.
