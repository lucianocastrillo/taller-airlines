# Pixel style rules

For everything drawn on the canvas or in the interface. The colors are in [palette.ts](./palette.ts); see them all at `#/pieces`.

1. **Light comes from the top left.** Highlight goes on top and left edges, shadow on bottom and right ones. On an isometric block: top face highlight, left face base, right face shadow.
2. **Every object has a dark outline**, one art pixel wide, in `outline`. Never pure black.
3. **Two tones plus a highlight.** Fill with `base`, shade with `shadow`, and keep `highlight` for edges and small shines. All three come from the same ramp.
4. **One art pixel is 2 x 2 CSS pixels.** Draw at 1x on a canvas of half the size and show it at 2x. Positions and sizes are whole art pixels.
5. **No smoothing.** `image-rendering: pixelated` on the canvas, `imageSmoothingEnabled = false` on its context. Canvas paths and `arc()` smooth their edges: use `fillRect` or `drawImage`.
6. **No gradients and no transparency.** Where a mix of two colors is needed, alternate their pixels.
7. **No color outside the palette.** Use the ramps of the material you draw: `palette.wood` for a table, `palette.skin` for a face.
8. **Shadows on the floor** are one flat shape in `dropShadow`, without an outline, to the bottom right of the object.
9. **Blinking lights** use `palette.signal`: `base` is on, `highlight` is its bright center, `shadow` is off. With reduced motion they stay on.
10. **All art is original.** Nothing is copied or traced from another game.

## Rooms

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
