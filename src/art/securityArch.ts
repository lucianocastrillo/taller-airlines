import { scannerArch } from './scannerArch.ts'
import { right, type Sprite } from '../engine/sprite.ts'
import { palette } from '../ui/palette.ts'

// The shared arch with its three lights going off one at a time. In the still frame all are on.
export const securityArch: Sprite = {
  ...scannerArch,
  animation: { frames: 4, frameMs: 400 },
  drawFront(context, frame) {
    scannerArch.drawFront!(context, frame)
    if (frame) right(context, 13, 8 + 14 * (frame - 1), 46, 4, 2, palette.signal.green.shadow)
  },
}
