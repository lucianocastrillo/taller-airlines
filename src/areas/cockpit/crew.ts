import type { Crew } from '../../crew/crew.ts'
import { FlightStatus } from './FlightStatus.tsx'

export const cockpitCrew: Crew = {
  name: 'Captain Fede Luna',
  look: { skin: 'medium', hairStyle: 'short', hairColor: 'gray' },
  team: 'Flight crew',
  whatWeDo:
    'We watch the five steps of your journey. With all 5 stamps you can take off right away. We also count down to your first day at Taller.',
  Extra: FlightStatus,
}
