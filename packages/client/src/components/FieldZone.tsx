import React from 'react'
import { CardInstance, CardTemplate, Zone } from '@kam-tcg/shared'
import { Card } from './Card'

interface Props {
  title: string
  cards: CardInstance[]
  templates: Map<string, CardTemplate>
  onCardClick?: (card: CardInstance) => void
  zoneType?: string
  isOpponent?: boolean
}

export function FieldZone({ title, cards, templates, onCardClick, zoneType, isOpponent }: Props) {
  const allFaceDown = zoneType === 'hand' && isOpponent

  return (
    <div style={{ margin: '4px 0' }}>
      <div style={{
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 4,
        color: '#666',
        paddingLeft: 4,
      }}>
        {title} ({cards.length})
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', minHeight: 40 }}>
        {cards.length === 0 && (
          <div style={{
            fontSize: 11,
            color: '#bbb',
            padding: '8px 4px',
            fontStyle: 'italic',
          }}>
            empty
          </div>
        )}
        {cards.map((card) => {
          const template = templates.get(card.templateId)
          if (!template) return null
          return (
            <Card
              key={card.instanceId}
              card={card}
              template={template}
              faceDown={allFaceDown || card.faceDown}
              onClick={onCardClick ? () => onCardClick(card) : undefined}
              small={card.zone === Zone.Hand}
            />
          )
        })}
      </div>
    </div>
  )
}
