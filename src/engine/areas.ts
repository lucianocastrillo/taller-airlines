import { cargo } from '../rooms/cargo.ts'
import { checkIn } from '../rooms/checkIn.ts'
import { cockpit } from '../rooms/cockpit.ts'
import { galley } from '../rooms/galley.ts'
import { gate } from '../rooms/gate.ts'
import { security } from '../rooms/security.ts'
import type { AreaId, Room } from './room.ts'

// The six areas. AREA_IDS in src/data/talents.ts has them in journey order.
export const areas: Record<AreaId, { name: string; room: Room }> = {
  'check-in': { name: 'Check-in counter', room: checkIn },
  security: { name: 'Security checkpoint', room: security },
  gate: { name: 'Boarding gate', room: gate },
  cargo: { name: 'Cargo hold', room: cargo },
  galley: { name: 'Galley', room: galley },
  cockpit: { name: 'Cockpit', room: cockpit },
}
