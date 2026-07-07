import React from 'react'

interface Props {
  type: 'coinflip' | 'choose_player'
  onVote: (choice: string) => void
}

export function VoteScene({ type, onVote }: Props) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      gap: 24,
    }}>
      <h1 style={{ margin: 0 }}>Choose First Player</h1>
      <p style={{ color: '#666', margin: 0 }}>
        Vote for who starts. If both choose coinflip, it's random.
      </p>
      <div style={{ display: 'flex', gap: 16 }}>
        <button onClick={() => onVote('coinflip')} style={btnStyle}>Coin Flip</button>
        <button onClick={() => onVote('player_0')} style={btnStyle}>I Go First</button>
        <button onClick={() => onVote('player_1')} style={btnStyle}>Opponent Goes First</button>
      </div>
    </div>
  )
}

const btnStyle: React.CSSProperties = {
  padding: '12px 32px',
  fontSize: 16,
  borderRadius: 8,
  border: '2px solid #333',
  backgroundColor: '#fff',
  cursor: 'pointer',
  fontWeight: 'bold',
}
