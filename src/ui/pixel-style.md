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
