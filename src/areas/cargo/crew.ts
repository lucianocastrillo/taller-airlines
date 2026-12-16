import type { Crew } from '../../crew/crew.ts'
import { LaptopProgress } from './LaptopProgress.tsx'

export const cargoCrew: Crew = {
  name: 'Dario Cobblewick',
  look: { skin: 'tan', hairStyle: 'short', hairColor: 'red' },
  team: 'Asset Management',
  whatWeDo:
    'We set up your laptop with what your role needs and pack it. Then a courier takes it to your door, with a tracking number to follow it. When it arrives, open the box, turn it on and tell us that it works.',
  howToReach: ['Chat: #demo-assets', 'Email: demo-assets@example.com'],
  Extra: LaptopProgress,
}
