import React from 'react'

interface Props {
  onConnect: () => void
  onRoomJoin: (roomId: string) => void
}

export function MenuScene({ onConnect, onRoomJoin }: Props) {
  const [mode, setMode] = React.useState<'menu' | 'create' | 'join'>('menu')

  if (mode === 'create') {
    return (
      <div>
        <h1>Crear Sala</h1>
        <p>Esperando oponente...</p>
        <button onClick={() => setMode('menu')}>Volver</button>
      </div>
    )
  }

  if (mode === 'join') {
    return (
      <div>
        <h1>Unirse a Sala</h1>
        <input placeholder="ID de sala" />
        <button onClick={() => onRoomJoin('room_temp')}>Unirse</button>
        <button onClick={() => setMode('menu')}>Volver</button>
      </div>
    )
  }

  return (
    <div>
      <h1>Kam TCG</h1>
      <button onClick={() => { onConnect(); setMode('create') }}>Crear Sala</button>
      <button onClick={() => { onConnect(); setMode('join') }}>Unirse a Sala</button>
    </div>
  )
}
