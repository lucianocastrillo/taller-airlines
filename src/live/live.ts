import { LIVE } from './config.ts'
import type { Connection } from './connection.ts'
import type { Kind, Messages, Visitor } from './contract.ts'

// The only door to the other visitors: features never talk to the service. The rest of the live part loads after the game.

type Listener<K extends Kind> = (from: Visitor, content: Messages[K]) => void

/** This visitor in getOnline(). It lasts until the page is closed or reloaded. */
export const myId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')

let connection: Connection | undefined
let online: Visitor[] | null = null
const listeners = new Set<() => void>()
const messageListeners: { [K in Kind]: Set<Listener<K>> } = { walk: new Set(), phrase: new Set(), emote: new Set(), takeoff: new Set() }

function setOnline(next: Visitor[] | null) {
  online = next
  listeners.forEach((listener) => listener())
}

/** Calls the listener when getOnline() changes. Returns the function that stops it. */
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Everyone in the game, this visitor included, or null while there is no connection. */
export function getOnline() {
  return online
}

/** Tells the others. Without a connection, or after too many messages in a row, it does nothing and returns false. */
export function send<K extends Kind>(kind: K, content: Messages[K]) {
  return connection?.send(kind, content) ?? false
}

/** Calls the listener with each message of that kind from another visitor online. Returns the function that stops it. */
export function listen<K extends Kind>(kind: K, listener: Listener<K>) {
  messageListeners[kind].add(listener)
  return () => {
    messageListeners[kind].delete(listener)
  }
}

/** Connects in the background, and again whenever the connection is lost, until the returned function is called. */
export function connect() {
  if (!LIVE) return
  let left = false
  // The room asked for its first frame before, so it is already drawn.
  const request = requestAnimationFrame(() => {
    import('./connection.ts')
      .then(({ openConnection }) => {
        if (left) return
        connection = openConnection(myId, setOnline, (kind, from, content) => {
          // Later, so an error in a listener does not stop the reading of what arrives.
          messageListeners[kind].forEach((listener) => queueMicrotask(() => listener(from, content)))
        })
      })
      // Not downloaded, or not supported: the game goes on alone.
      .catch(() => {})
  })
  return () => {
    left = true
    cancelAnimationFrame(request)
    connection?.close()
    connection = undefined
    setOnline(null)
  }
}
