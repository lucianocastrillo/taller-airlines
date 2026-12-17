import { cargoCrew } from '../areas/cargo/crew.ts'
import { checkInCrew } from '../areas/check-in/crew.ts'
import { cockpitCrew } from '../areas/cockpit/crew.ts'
import { galleyCrew } from '../areas/galley/crew.ts'
import { gateCrew } from '../areas/gate/crew.ts'
import { securityCrew } from '../areas/security/crew.ts'
import type { Crew } from '../crew/crew.ts'
import { cargo } from '../rooms/cargo.ts'
import { checkIn } from '../rooms/checkIn.ts'
import { cockpit } from '../rooms/cockpit.ts'
import { galley } from '../rooms/galley.ts'
import { gate } from '../rooms/gate.ts'
import { security } from '../rooms/security.ts'
import type { AreaId, Room } from './room.ts'

// The six areas. AREA_IDS in src/data/talents.ts has them in journey order.
export const areas: Record<AreaId, { name: string; room: Room; crew: Crew }> = {
  'check-in': { name: 'Check-in counter', room: checkIn, crew: checkInCrew },
  security: { name: 'Security checkpoint', room: security, crew: securityCrew },
  gate: { name: 'Boarding gate', room: gate, crew: gateCrew },
  cargo: { name: 'Cargo hold', room: cargo, crew: cargoCrew },
  galley: { name: 'Galley', room: galley, crew: galleyCrew },
  cockpit: { name: 'Cockpit', room: cockpit, crew: cockpitCrew },
}

/** Whether the door between two areas is on the way to another one. The doors make no loops. */
export function leadsTo(target: AreaId, from: AreaId, to: AreaId): boolean {
  return to === target || areas[to].room.doors.some((door) => door.to !== from && leadsTo(target, to, door.to))
}
