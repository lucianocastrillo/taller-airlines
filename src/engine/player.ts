import { getCurrentTalent } from '../data/talents.ts'
import { checkIn } from '../rooms/checkIn.ts'
import { createGesture } from './gesture.ts'
import { createWalker } from './walker.ts'

const walker = createWalker(checkIn, checkIn.entry)
const gesture = createGesture(walker)

// The avatar of the current talent. travel.ts puts it in the area where it was. Any feature can import it to make it walk or to know when it arrives.
export const player = Object.assign(walker, {
  ownShadow: true,
  // Plays a gesture, after the walk in course if there is one. The next walk stops it. Null stops it at once.
  emote: gesture.play,
  draw(context: CanvasRenderingContext2D, time: number) {
    // Read on every frame, so a change of talent or look shows at once.
    gesture.draw(context, getCurrentTalent().avatar, time)
  },
})
