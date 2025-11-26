// Card Types
export const CARD_TYPES = {
  CREATURE: 'creature',
  SPELL: 'spell',
};

// Card Rarities for different holo effects
export const RARITIES = {
  COMMON: 'common',
  UNCOMMON: 'uncommon',
  RARE: 'rare',
  EPIC: 'epic',
  LEGENDARY: 'legendary',
};

// Card color themes
export const CARD_COLORS = {
  FIRE: { primary: '#ff6b35', secondary: '#f7931e', glow: 'hsl(15, 100%, 60%)' },
  WATER: { primary: '#4fc3f7', secondary: '#0288d1', glow: 'hsl(195, 100%, 60%)' },
  NATURE: { primary: '#81c784', secondary: '#388e3c', glow: 'hsl(120, 60%, 55%)' },
  SHADOW: { primary: '#9575cd', secondary: '#512da8', glow: 'hsl(270, 60%, 60%)' },
  LIGHT: { primary: '#fff59d', secondary: '#fbc02d', glow: 'hsl(50, 100%, 70%)' },
  ARCANE: { primary: '#f48fb1', secondary: '#c2185b', glow: 'hsl(330, 70%, 65%)' },
  STORM: { primary: '#90caf9', secondary: '#1565c0', glow: 'hsl(210, 80%, 65%)' },
};

// Sample cards for the game
export const ALL_CARDS = [
  // FIRE CREATURES
  {
    id: 1,
    name: 'Ember Sprite',
    type: CARD_TYPES.CREATURE,
    color: 'FIRE',
    cost: 2,
    attack: 3,
    health: 2,
    effect: 'When summoned, deal 1 damage to target creature.',
    rarity: RARITIES.COMMON,
  },
  {
    id: 2,
    name: 'Inferno Dragon',
    type: CARD_TYPES.CREATURE,
    color: 'FIRE',
    cost: 6,
    attack: 7,
    health: 5,
    effect: 'Flying. Deals 2 damage to all enemies when attacking.',
    rarity: RARITIES.LEGENDARY,
  },
  // WATER CREATURES
  {
    id: 3,
    name: 'Tidal Guardian',
    type: CARD_TYPES.CREATURE,
    color: 'WATER',
    cost: 4,
    attack: 3,
    health: 6,
    effect: 'Shield. Reduce incoming damage by 1.',
    rarity: RARITIES.RARE,
  },
  {
    id: 4,
    name: 'Frost Wisp',
    type: CARD_TYPES.CREATURE,
    color: 'WATER',
    cost: 1,
    attack: 1,
    health: 2,
    effect: 'Freeze target creature for 1 turn.',
    rarity: RARITIES.COMMON,
  },
  // NATURE CREATURES
  {
    id: 5,
    name: 'Ancient Treant',
    type: CARD_TYPES.CREATURE,
    color: 'NATURE',
    cost: 5,
    attack: 4,
    health: 8,
    effect: 'Heal 2 health to your hero at end of turn.',
    rarity: RARITIES.EPIC,
  },
  {
    id: 6,
    name: 'Vine Serpent',
    type: CARD_TYPES.CREATURE,
    color: 'NATURE',
    cost: 3,
    attack: 4,
    health: 3,
    effect: 'Entangle: Target cannot attack next turn.',
    rarity: RARITIES.UNCOMMON,
  },
  // SHADOW CREATURES
  {
    id: 7,
    name: 'Void Stalker',
    type: CARD_TYPES.CREATURE,
    color: 'SHADOW',
    cost: 4,
    attack: 5,
    health: 3,
    effect: 'Stealth. Cannot be targeted until it attacks.',
    rarity: RARITIES.RARE,
  },
  {
    id: 8,
    name: 'Nightmare Beast',
    type: CARD_TYPES.CREATURE,
    color: 'SHADOW',
    cost: 7,
    attack: 8,
    health: 6,
    effect: 'Drain: Heal for damage dealt.',
    rarity: RARITIES.LEGENDARY,
  },
  // LIGHT CREATURES
  {
    id: 9,
    name: 'Radiant Angel',
    type: CARD_TYPES.CREATURE,
    color: 'LIGHT',
    cost: 5,
    attack: 4,
    health: 5,
    effect: 'Divine Shield. Heal 3 to all allies when summoned.',
    rarity: RARITIES.EPIC,
  },
  {
    id: 10,
    name: 'Holy Squire',
    type: CARD_TYPES.CREATURE,
    color: 'LIGHT',
    cost: 2,
    attack: 2,
    health: 3,
    effect: 'Adjacent allies gain +1 attack.',
    rarity: RARITIES.COMMON,
  },
  // ARCANE CREATURES
  {
    id: 11,
    name: 'Mystic Phoenix',
    type: CARD_TYPES.CREATURE,
    color: 'ARCANE',
    cost: 6,
    attack: 5,
    health: 4,
    effect: 'Rebirth: Returns to hand when destroyed.',
    rarity: RARITIES.LEGENDARY,
  },
  // STORM CREATURES
  {
    id: 12,
    name: 'Thunder Elemental',
    type: CARD_TYPES.CREATURE,
    color: 'STORM',
    cost: 4,
    attack: 4,
    health: 4,
    effect: 'Rush. Can attack immediately when summoned.',
    rarity: RARITIES.RARE,
  },
  // FIRE SPELLS
  {
    id: 13,
    name: 'Fireball',
    type: CARD_TYPES.SPELL,
    color: 'FIRE',
    cost: 3,
    effect: 'Deal 5 damage to target creature or hero.',
    rarity: RARITIES.COMMON,
  },
  {
    id: 14,
    name: 'Inferno Wave',
    type: CARD_TYPES.SPELL,
    color: 'FIRE',
    cost: 6,
    effect: 'Deal 3 damage to all enemy creatures.',
    rarity: RARITIES.EPIC,
  },
  // WATER SPELLS
  {
    id: 15,
    name: 'Tidal Surge',
    type: CARD_TYPES.SPELL,
    color: 'WATER',
    cost: 2,
    effect: 'Return target creature to its owner\'s hand.',
    rarity: RARITIES.UNCOMMON,
  },
  {
    id: 16,
    name: 'Frozen Tomb',
    type: CARD_TYPES.SPELL,
    color: 'WATER',
    cost: 4,
    effect: 'Freeze all enemy creatures for 1 turn.',
    rarity: RARITIES.RARE,
  },
  // NATURE SPELLS
  {
    id: 17,
    name: 'Wild Growth',
    type: CARD_TYPES.SPELL,
    color: 'NATURE',
    cost: 2,
    effect: 'Give target creature +2/+2.',
    rarity: RARITIES.COMMON,
  },
  {
    id: 18,
    name: 'Nature\'s Blessing',
    type: CARD_TYPES.SPELL,
    color: 'NATURE',
    cost: 5,
    effect: 'Summon two 2/2 Forest Sprites.',
    rarity: RARITIES.RARE,
  },
  // SHADOW SPELLS
  {
    id: 19,
    name: 'Dark Ritual',
    type: CARD_TYPES.SPELL,
    color: 'SHADOW',
    cost: 1,
    effect: 'Sacrifice a creature to draw 2 cards.',
    rarity: RARITIES.UNCOMMON,
  },
  {
    id: 20,
    name: 'Soul Drain',
    type: CARD_TYPES.SPELL,
    color: 'SHADOW',
    cost: 4,
    effect: 'Destroy target creature with 4 or less attack.',
    rarity: RARITIES.RARE,
  },
  // LIGHT SPELLS
  {
    id: 21,
    name: 'Holy Light',
    type: CARD_TYPES.SPELL,
    color: 'LIGHT',
    cost: 2,
    effect: 'Heal 5 health to any target.',
    rarity: RARITIES.COMMON,
  },
  {
    id: 22,
    name: 'Divine Judgement',
    type: CARD_TYPES.SPELL,
    color: 'LIGHT',
    cost: 7,
    effect: 'Destroy all creatures with 5 or more attack.',
    rarity: RARITIES.EPIC,
  },
  // ARCANE SPELLS
  {
    id: 23,
    name: 'Arcane Blast',
    type: CARD_TYPES.SPELL,
    color: 'ARCANE',
    cost: 1,
    effect: 'Deal 2 damage. If you cast a spell last turn, deal 4 instead.',
    rarity: RARITIES.COMMON,
  },
  {
    id: 24,
    name: 'Time Warp',
    type: CARD_TYPES.SPELL,
    color: 'ARCANE',
    cost: 8,
    effect: 'Take an extra turn after this one.',
    rarity: RARITIES.LEGENDARY,
  },
  // STORM SPELLS
  {
    id: 25,
    name: 'Lightning Bolt',
    type: CARD_TYPES.SPELL,
    color: 'STORM',
    cost: 2,
    effect: 'Deal 3 damage. Draw a card.',
    rarity: RARITIES.UNCOMMON,
  },
  {
    id: 26,
    name: 'Thunderstorm',
    type: CARD_TYPES.SPELL,
    color: 'STORM',
    cost: 5,
    effect: 'Deal 2 damage to all creatures. Stun random enemy.',
    rarity: RARITIES.RARE,
  },
];

// Helper function to get a shuffled deck
export const createDeck = () => {
  const deck = [...ALL_CARDS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};

// Helper to draw cards from deck
export const drawCards = (deck, count) => {
  const drawn = deck.slice(0, count);
  const remaining = deck.slice(count);
  return { drawn, remaining };
};
