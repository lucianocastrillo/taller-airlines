import type { Visitor } from '../../live/contract.ts'

// Who said it and where, or nobody for the player.
type Author = Pick<Visitor, 'id' | 'area'>
export type Message = { id: number; text: string; from?: Author }

// Only in memory. Oldest first; a new array on every change.
let messages: Message[] = []
let lastId = 0
const listeners = new Set<() => void>()

function set(next: Message[]) {
  messages = next
  listeners.forEach((listener) => listener())
}

/** Calls the listener when a message appears or goes. Returns the function that stops it. */
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getMessages() {
  return messages
}

/** Shows a message over the avatar for as long as it takes to read. One with only spaces shows nothing. Another visitor has only their newest. */
export function say(typed: string, from?: Author) {
  const text = typed.trim()
  if (!text) return
  const message = { id: ++lastId, text, from }
  set([...messages.filter((other) => !from || other.from?.id !== from.id), message])
  setTimeout(() => set(messages.filter((other) => other !== message)), 3000 + 60 * text.length)
}

export function clearMessages() {
  set([])
}
