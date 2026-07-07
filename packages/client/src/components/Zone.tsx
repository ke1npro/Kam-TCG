import React from 'react'
import { CardInstance, CardTemplate } from '@kam-tcg/shared'

interface Props {
  title: string
  cards: CardInstance[]
  templates: Map<string, CardTemplate>
  onCardClick?: (card: CardInstance) => void
}

export function FieldZone({ title, cards, templates, onCardClick }: Props) {
  return (
    <div style={{ margin: 8 }}>
      <h4 style={{ margin: '4px 0' }}>{title} ({cards.length})</h4>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {cards.map((card) => {
          const template = templates.get(card.templateId)
          if (!template) return null
          return (
            <div
              key={card.instanceId}
              onClick={() => onCardClick?.(card)}
              style={{
                width: 100,
                height: 140,
                border: '1px solid #999',
                borderRadius: 6,
                padding: 6,
                backgroundColor: card.faceDown ? '#666' : '#fff',
                opacity: card.state === 'inactive' ? 0.6 : 1,
                display: 'flex',
                flexDirection: 'column',
                fontSize: 12,
              }}
            >
              {card.faceDown ? (
                <div style={{ color: '#fff', textAlign: 'center' }}>?</div>
              ) : (
                <>
                  <strong>{template.name}</strong>
                  {template.type === 'unit' && (
                    <div>{card.strength}/{card.resistance}</div>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
