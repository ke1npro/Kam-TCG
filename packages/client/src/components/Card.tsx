import React from 'react'
import { CardInstance, CardTemplate, CardType, UnitState } from '@kam-tcg/shared'

interface Props {
  card: CardInstance
  template: CardTemplate
  faceDown?: boolean
  onClick?: () => void
  selected?: boolean
  style?: React.CSSProperties
  small?: boolean
}

export function Card({ card, template, faceDown, onClick, selected, style, small }: Props) {
  const width = small ? 80 : 120
  const height = small ? 120 : 180

  if (faceDown) {
    return (
      <div
        onClick={onClick}
        style={{
          width,
          height,
          border: '2px solid #333',
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#666',
          color: '#fff',
          cursor: onClick ? 'pointer' : 'default',
          userSelect: 'none',
          ...style,
        }}
      >
        <div style={{ fontSize: small ? 20 : 32 }}>?</div>
      </div>
    )
  }

  const isUnit = template.type === CardType.Unit
  const bgColor = isUnit ? '#e8f5e9' : '#fff3e0'
  const borderColor = selected ? '#2196f3' : card.state === UnitState.Inactive ? '#bbb' : '#333'

  return (
    <div
      onClick={onClick}
      style={{
        width,
        height,
        border: `2px solid ${borderColor}`,
        borderRadius: 8,
        padding: small ? 4 : 8,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: bgColor,
        cursor: onClick ? 'pointer' : 'default',
        opacity: card.state === UnitState.Inactive ? 0.6 : 1,
        userSelect: 'none',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <div style={{
        fontWeight: 'bold',
        fontSize: small ? 10 : 14,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {template.name}
      </div>
      {template.level ? (
        <div style={{ fontSize: small ? 8 : 12, color: '#f5a623' }}>
          {'★'.repeat(template.level)}
        </div>
      ) : null}
      {isUnit && (
        <div style={{ fontSize: small ? 10 : 12, marginTop: 2 }}>
          <span style={{ color: '#d32f2f' }}>{card.strength}</span>
          <span style={{ color: '#999' }}>/</span>
          <span style={{ color: '#388e3c' }}>{card.resistance}</span>
          {card.maxResistance > card.resistance && (
            <span style={{ color: '#999', fontSize: 9 }}> ({card.maxResistance})</span>
          )}
        </div>
      )}
      <div style={{
        fontSize: small ? 7 : 10,
        marginTop: 4,
        flex: 1,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        lineHeight: 1.2,
      }}>
        {template.description}
      </div>
    </div>
  )
}
