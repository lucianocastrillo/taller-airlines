import { isOver, type AvatarLook } from '../avatar/avatar.ts'
import { drawAvatarImage } from '../avatar/avatarImage.ts'
import type { Walker } from './walker.ts'

// When each gesture is easiest to recognize: the hand up, both arms up, the thumb out. Shown still with reduced motion.
const stillAt = { wave: 120, dance: 640, 'thumbs-up': 450 }
export type Emote = keyof typeof stillAt

// The gestures of whoever walks with that walker, the player or another visitor: the same rules for all.
export function createGesture(walker: Walker) {
  // It starts once they stand.
  let emote: { action: Emote; startedAt?: number } | null = null

  const gesture = {
    // Plays a gesture, after the walk in course if there is one. The next walk stops it. Null stops it at once.
    play(action: Emote | null) {
      emote = action && { action }
    },
    // Starts or ends it, as the walk and the clock say, and returns the time it is. Drawing does it too.
    update() {
      // Not the time of the frame: reduced motion holds it at 0, and the gesture has to end anyway.
      const now = performance.now()
      if (emote?.startedAt !== undefined && (walker.destination || isOver(emote.action, now - emote.startedAt))) emote = null
      if (emote && !walker.destination) emote.startedAt ??= now
      return now
    },
    // With reduced motion the time is 0.
    draw(context: CanvasRenderingContext2D, avatar: AvatarLook, time: number) {
      const now = gesture.update()
      const { facing, destination, stepMs } = walker
      if (destination) drawAvatarImage(context, avatar, facing, 'walk', stepMs)
      else if (emote) drawAvatarImage(context, avatar, facing, emote.action, time ? now - emote.startedAt! : stillAt[emote.action])
      else drawAvatarImage(context, avatar, facing, 'stand', time)
    },
  }
  return gesture
}
