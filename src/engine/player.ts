import { drawAvatarImage } from '../avatar/avatarImage.ts'
import { getCurrentTalent } from '../data/talents.ts'
import { sample } from '../rooms/sample.ts'
import { createWalker } from './walker.ts'

// The avatar of the current talent. Any feature can import it to make it walk or to know when it arrives.
export const player = Object.assign(createWalker(sample, sample.entry), {
  ownShadow: true,
  draw(context: CanvasRenderingContext2D, time: number) {
    const { facing, destination, stepMs } = player
    // Read on every frame, so a change of talent or look shows at once.
    const { avatar } = getCurrentTalent()
    if (destination) drawAvatarImage(context, avatar, facing, 'walk', stepMs)
    else drawAvatarImage(context, avatar, facing, 'stand', time)
  },
})
