// The switch of the whole live part. With false the game never connects and is played alone.
export const LIVE = true

// Supabase Realtime. The key is made to be public: it only opens the public channels.
export const SERVICE_URL = 'wss://nsgoezcltjnecgzjyvzd.supabase.co/realtime/v1'
export const PUBLIC_KEY = 'sb_publishable__3OP_pw7W1-XxQlm1vQC6w_kIRwwhMZ'

/** Visitors meet only on the published site. Any other copy of the game has a channel apart, so tests never reach them. */
export function channelFor(hostname: string) {
  return hostname === 'lucianocastrillo.github.io' ? 'airport' : 'airport-local'
}
