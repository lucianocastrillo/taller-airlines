import type { Crew } from '../../crew/crew.ts'
import { BlockedSteps } from './BlockedSteps.tsx'

export const galleyCrew: Crew = {
  name: 'Priya Lanternby',
  look: { skin: 'tan', hairStyle: 'curly', hairColor: 'black' },
  team: 'Talent Care',
  whatWeDo:
    'Welcome on board! Bring us your questions about your benefits, your wellbeing or your first days, and any other you do not know who to ask. If something worries you or gets stuck, we listen and find the right team with you.',
  howToReach: [
    'Chat: #demo-care',
    'Email: demo-care@example.com',
    'Blocked? The Talent Care team is on it: ask us in the chat or by email.',
  ],
  Extra: BlockedSteps,
}
