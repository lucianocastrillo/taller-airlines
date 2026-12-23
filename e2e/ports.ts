import { createServer, type Server } from 'node:net'

// Free ports for this run, so two worktrees can run the journeys at once. The runner picks them, and its workers, which
// load the config again, inherit them through the environment instead of picking others.
if (!process.env.JOURNEY_PORTS) {
  // All three open together, so the system cannot hand out the same one twice.
  const servers = await Promise.all([0, 1, 2].map(() => new Promise<Server>((resolve) => { const server = createServer().listen(0, () => resolve(server)) })))
  process.env.JOURNEY_PORTS = servers.map((server) => (server.address() as { port: number }).port).join(',')
  await Promise.all(servers.map((server) => new Promise((resolve) => server.close(resolve))))
}

export const [port, offPort, livePort] = process.env.JOURNEY_PORTS.split(',').map(Number)
