import { CardTemplate, CardType, SupportType, Rarity } from '@kam-tcg/shared'

// ────────────────────────────────────────────────────────────
// Cartas de prueba para el MVP
// ────────────────────────────────────────────────────────────

export const testCards: CardTemplate[] = [

  // ── Soldado Raso ─────────────────────────────────────────
  {
    id: 'soldado_raso',
    name: 'Soldado Raso',
    type: CardType.Unit,
    subtypes: ['Humano', 'Soldado'],
    rarity: Rarity.Common,
    level: 1,
    baseStrength: 2,
    baseResistance: 3,
    description: 'Un soldado de infantería básico. Sin habilidades especiales.',
    keywords: [],
    effects: [],
    costs: [],
  },

  // ── Ingeniero Mecánico ────────────────────────────────────
  {
    id: 'ingeniero_mecanico',
    name: 'Ingeniero Mecánico',
    type: CardType.Unit,
    subtypes: ['Humano', 'Máquina'],
    rarity: Rarity.Common,
    level: 2,
    baseStrength: 3,
    baseResistance: 4,
    description: 'Al ser invocado, roba 1 carta.',
    keywords: [],
    effects: [
      {
        trigger: 'onSummon',
        effectType: 'drawCards',
        params: { amount: 1 },
      },
    ],
    costs: [],
  },

  // ── Gólem Guardián ──────────────────────────────────────
  {
    id: 'golem_guardian',
    name: 'Gólem Guardián',
    type: CardType.Unit,
    subtypes: ['Máquina', 'Gólem'],
    rarity: Rarity.Rare,
    level: 3,
    baseStrength: 5,
    baseResistance: 8,
    description: 'Mientras permanezca en el campo, las demás unidades Máquina obtienen +1 de Fuerza.',
    keywords: [],
    effects: [
      {
        trigger: 'continuous',
        effectType: 'modifyStats',
        params: {
          target: 'allied',
          subtype: 'Máquina',
          excludeSelf: true,
          strength: 1,
          resistance: 0,
          duration: 'permanent',
        },
      },
    ],
    costs: [],
  },

  // ── Reparación de Emergencia ─────────────────────────────
  {
    id: 'reparacion_emergencia',
    name: 'Reparación de Emergencia',
    type: CardType.Support,
    supportType: SupportType.Instant,
    subtypes: ['Táctica'],
    rarity: Rarity.Common,
    description: 'Una unidad aliada recupera toda su Resistencia.',
    keywords: [],
    effects: [
      {
        trigger: 'onPlay',
        effectType: 'healUnit',
        params: { fullHeal: true },
      },
    ],
    costs: [
      {
        type: 'discardCards',
        params: { amount: 1 },
      },
    ],
  },

  // ── Torre de Vigilancia ──────────────────────────────────
  {
    id: 'torre_vigilancia',
    name: 'Torre de Vigilancia',
    type: CardType.Support,
    supportType: SupportType.Permanent,
    subtypes: ['Estructura'],
    rarity: Rarity.Common,
    description: 'Tus unidades obtienen +1 de Resistencia mientras permanezca en juego.',
    keywords: [],
    effects: [
      {
        trigger: 'continuous',
        effectType: 'modifyStats',
        params: {
          target: 'allied',
          strength: 0,
          resistance: 1,
          duration: 'untilRemoved',
        },
      },
    ],
    costs: [],
  },

  // ── Espada de Acero ─────────────────────────────────────
  {
    id: 'espada_acero',
    name: 'Espada de Acero',
    type: CardType.Support,
    supportType: SupportType.Equipment,
    subtypes: ['Arma'],
    rarity: Rarity.Common,
    description: 'La unidad equipada obtiene +2 de Fuerza. Puede cambiarse de objetivo durante la Fase Principal. Se destruye si la unidad equipada es destruida.',
    keywords: [],
    effects: [
      {
        trigger: 'onEquip',
        effectType: 'modifyStats',
        params: {
          target: 'equipped',
          strength: 2,
          resistance: 0,
          duration: 'untilRemoved',
        },
      },
    ],
    costs: [],
  },
]
