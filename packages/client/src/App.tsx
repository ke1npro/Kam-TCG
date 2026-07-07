import React from 'react'
import { CardTemplate } from '@kam-tcg/shared'
import { testCards } from '@kam-tcg/card-data'

import { MenuScene } from './scenes/MenuScene'
import { VoteScene } from './scenes/VoteScene'
import { GameScene } from './scenes/GameScene'
import { useWebSocket } from './hooks/useWebSocket'

const WS_URL = import.meta.env.VITE_SERVER_URL || `ws://${window.location.host}`

export default function App() {
  const { state, actions } = useWebSocket(WS_URL)
  const [templates] = React.useState<Map<string, CardTemplate>>(
    () => new Map(testCards.map(c => [c.id, c]))
  )

  if (state.gameStatus === 'vote' && state.vote) {
    return <VoteScene type={state.vote.type} onVote={actions.vote} />
  }

  if (state.gameStatus !== 'menu') {
    return (
      <GameScene
        state={state}
        actions={actions}
        templates={templates}
      />
    )
  }

  return (
    <MenuScene
      onConnect={() => actions.createRoom(2)}
      onRoomJoin={(roomId) => actions.joinRoom(roomId)}
    />
  )
}
