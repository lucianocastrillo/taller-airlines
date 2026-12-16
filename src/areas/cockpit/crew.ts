import type { Crew } from '../../crew/crew.ts'
import { FlightStatus } from './FlightStatus.tsx'

export const cockpitCrew: Crew = {
  name: 'Captain Isolde Wrenfield',
  look: { skin: 'medium', hairStyle: 'short', hairColor: 'gray' },
  team: 'Flight crew',
  whatWeDo:
    'Takeoff is your first day at Taller. We watch the five steps of your journey and take off when all of them are done and your start date arrives.',
  howToReach: ['Chat: #demo-cockpit', 'Email: demo-cockpit@example.com'],
  Extra: FlightStatus,
}
