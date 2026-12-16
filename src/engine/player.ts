import { drawAvatarImage } from '../avatar/avatarImage.ts'
import { getCurrentTalent } from '../data/talents.ts'
import { checkIn } from '../rooms/checkIn.ts'
import { createWalker } from './walker.ts'

// The avatar of the current talent. travel.ts puts it in the area where it was. Any feature can import it to make it walk or to know when it arrives.
export const player = Object.assign(createWalker(checkIn, checkIn.entry), {
  ownShadow: true,
  draw(context: CanvasRenderingContext2D, time: number) {
    const { facing, destination, stepMs } = player
    // Read on every frame, so a change of talent or look shows at once.
    const { avatar } = getCurrentTalent()
    if (destination) drawAvatarImage(context, avatar, facing, 'walk', stepMs)
    else drawAvatarImage(context, avatar, facing, 'stand', time)
  },
})
