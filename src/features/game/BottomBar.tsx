import { Panel } from '../../ui/Panel.tsx'
import { ChatBar } from '../chat/ChatBar.tsx'

// Place for the chat and the emotes.
export function BottomBar() {
  return (
    <Panel title="Chat and emotes">
      <ChatBar />
    </Panel>
  )
}
