import { palette, type Ramp } from '../ui/palette.ts'

const cloud = [
  '.......wwwww..........',
  '....wwwwwwwwww........',
  '..wwwwwwwwwwwwwwww....',
  '.wwwwwwwwwwwwwwwwwwww.',
  'ssssssssssssssssssssss',
]

// A sky for what is seen through a window: lighter at the horizon, with clouds that go slowly to the right.
// Each cloud is its place along and the height of its top. They are back where they started after loop pixels.
export function cloudySky(sky: Ramp, horizon: number, loop: number, clouds: [number, number][]) {
  return (along: number, z: number, moved: number) => {
    for (const [start, high] of clouds) {
      const key = cloud[high - z]?.[(((along - start - moved) % loop) + loop) % loop]
      if (key === 'w') return palette.clothes.cream.highlight
      if (key === 's') return palette.clothes.cream.base
    }
    if (z < horizon + 3) return sky.highlight
    if (z === horizon + 3) return along % 2 ? sky.highlight : sky.base
    return sky.base
  }
}
