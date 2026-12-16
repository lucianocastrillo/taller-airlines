import { isOver } from '../avatar/avatar.ts'
import { drawAvatarImage } from '../avatar/avatarImage.ts'
import { getCurrentTalent } from '../data/talents.ts'
import { checkIn } from '../rooms/checkIn.ts'
import { createWalker } from './walker.ts'

// When each gesture is easiest to recognize: the hand up, both arms up, the thumb out. Shown still with reduced motion.
const stillAt = { wave: 120, dance: 640, 'thumbs-up': 450 }
type Emote = keyof typeof stillAt

// It starts once the player stands.
let emote: { action: Emote; startedAt?: number } | null = null

// The avatar of the current talent. travel.ts puts it in the area where it was. Any feature can import it to make it walk or to know when it arrives.
export const player = Object.assign(createWalker(checkIn, checkIn.entry), {
  ownShadow: true,
  // Plays a gesture, after the walk in course if there is one. The next walk stops it. Null stops it at once.
  emote(action: Emote | null) {
    emote = action && { action }
  },
  draw(context: CanvasRenderingContext2D, time: number) {
    const { facing, destination, stepMs } = player
    // Read on every frame, so a change of talent or look shows at once.
    const { avatar } = getCurrentTalent()
    // Not the time of the frame: reduced motion holds it at 0, and the gesture has to end anyway.
    const now = performance.now()
    if (emote?.startedAt !== undefined && (destination || isOver(emote.action, now - emote.startedAt))) emote = null
    if (destination) drawAvatarImage(context, avatar, facing, 'walk', stepMs)
    else if (emote) {
      emote.startedAt ??= now
      drawAvatarImage(context, avatar, facing, emote.action, time ? now - emote.startedAt : stillAt[emote.action])
    } else drawAvatarImage(context, avatar, facing, 'stand', time)
  },
})
