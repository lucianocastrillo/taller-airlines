// Takes the place of Supabase Realtime in the tests, here and in e2e/: it speaks its protocol and joins
// several games with each other, without network.

type Client = {
  deliver: (text: string) => void
  hangUp: () => void
  topic?: string
  key: string
  meta?: Record<string, unknown>
}

export type StandIn = ReturnType<typeof createStandIn>

export function createStandIn() {
  const clients = new Set<Client>()
  let lastRef = 0

  const standIn = {
    // full: it refuses to join, as with too many connections. silent: it accepts and never answers.
    mode: 'working' as 'working' | 'full' | 'silent',
    /** When each game tried to connect. */
    attempts: [] as number[],
    /** Every message the games sent, as text. */
    sent: [] as string[],

    connect(deliver: Client['deliver'], hangUp: Client['hangUp']) {
      const client: Client = { deliver, hangUp, key: '' }
      clients.add(client)
      standIn.attempts.push(performance.now())
      return {
        receive(text: string) {
          standIn.sent.push(text)
          if (standIn.mode !== 'silent') read(client, JSON.parse(text))
        },
        close: () => leave(client),
      }
    },
    /** Cuts every connection. With ghosts, the service still believes they are there. */
    cut({ ghosts = false } = {}) {
      for (const client of [...clients]) {
        client.deliver = () => {}
        if (!ghosts) leave(client)
        client.hangUp()
        client.hangUp = () => {}
      }
    },
    /** Closes the channel of everyone and keeps the connections. */
    closeChannels() {
      for (const client of [...clients]) {
        const { topic } = client
        leaveTopic(client)
        if (topic) deliver(client, topic, 'phx_close', {})
      }
    },
    /** Says anything to everyone, as whoever has the public key can. */
    broadcast(event: unknown, payload: unknown, more = {}) {
      for (const client of clients) if (client.topic) deliver(client, client.topic, 'broadcast', { type: 'broadcast', event, payload, ...more })
    },
    /** Any text at all, to everyone. */
    deliverAll(text: string) {
      for (const client of clients) client.deliver(text)
    },
    /** Someone else says they are present. */
    present(key: string, meta: Record<string, unknown>) {
      const topic = [...clients].find((client) => client.topic)!.topic!
      const client: Client = { deliver() {}, hangUp() {}, topic, key }
      clients.add(client)
      track(client, meta)
      return { track: (next: Record<string, unknown>) => track(client, next), leave: () => leave(client) }
    },
    topics: () => [...new Set([...clients].flatMap(({ topic }) => topic ?? []))],
  }

  function deliver(client: Client, topic: string, event: string, payload: unknown, ref: string | null = null) {
    client.deliver(JSON.stringify({ topic, event, payload, ref }))
  }

  function toTopic(topic: string, event: string, payload: unknown, except?: Client) {
    for (const client of clients) if (client.topic === topic && client !== except) deliver(client, topic, event, payload)
  }

  function read(client: Client, { topic, event, payload, ref }: any) {
    const reply = (status: string, response = {}) => deliver(client, topic, 'phx_reply', { status, response }, ref)
    if (event === 'phx_join') {
      if (standIn.mode === 'full') return reply('error', { reason: 'ConnectionRateLimitReached: Too many connected users' })
      client.topic = topic
      client.key = payload.config.presence.key
      reply('ok', { postgres_changes: [] })
      const state: Record<string, { metas: unknown[] }> = {}
      for (const { topic: other, key, meta } of clients) if (other === topic && meta) (state[key] ??= { metas: [] }).metas.push(meta)
      deliver(client, topic, 'presence_state', state)
    } else if (event === 'presence') {
      track(client, payload.payload)
      reply('ok')
    } else if (event === 'broadcast') toTopic(topic, 'broadcast', payload, client)
    else {
      if (event === 'phx_leave') leaveTopic(client)
      reply('ok')
    }
  }

  function track(client: Client, meta: Record<string, unknown>) {
    const before = client.meta
    client.meta = { ...meta, phx_ref: String(++lastRef) }
    toTopic(client.topic!, 'presence_diff', {
      joins: { [client.key]: { metas: [client.meta] } },
      leaves: before ? { [client.key]: { metas: [before] } } : {},
    })
  }

  function leaveTopic(client: Client) {
    const { topic, key, meta } = client
    client.topic = client.meta = undefined
    if (topic && meta) toTopic(topic, 'presence_diff', { joins: {}, leaves: { [key]: { metas: [meta] } } })
  }

  function leave(client: Client) {
    clients.delete(client)
    leaveTopic(client)
  }

  return standIn
}
