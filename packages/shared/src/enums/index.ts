export enum CardType {
  Unit = 'unit',
  Support = 'support',
}

export enum SupportType {
  Instant = 'instant',
  Permanent = 'permanent',
  Reactive = 'reactive',
  Equipment = 'equipment',
}

export enum Zone {
  Deck = 'deck',
  Hand = 'hand',
  UnitField = 'unitField',
  SupportField = 'supportField',
  Graveyard = 'graveyard',
}

export enum Phase {
  Start = 'start',
  Draw = 'draw',
  Main = 'main',
  Combat = 'combat',
  End = 'end',
}

export enum UnitState {
  Active = 'active',
  Inactive = 'inactive',
}

export enum Rarity {
  Common = 'common',
  Uncommon = 'uncommon',
  Rare = 'rare',
  Epic = 'epic',
  Legendary = 'legendary',
}

export enum GameStatus {
  Menu = 'menu',
  Vote = 'vote',
  Mulligan = 'mulligan',
  InProgress = 'inProgress',
  Paused = 'paused',
  Finished = 'finished',
}

export enum TurnAction {
  SummonUnit = 'summon_unit',
  PlaySupport = 'play_support',
  DeclareAttacker = 'declare_attacker',
  DeclareBlocker = 'declare_blocker',
  ActivateReactive = 'activate_reactive',
  Pass = 'pass',
  Concede = 'concede',
  Mulligan = 'mulligan',
  Vote = 'vote',
}
