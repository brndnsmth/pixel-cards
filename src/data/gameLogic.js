import { CARD_TYPES, ALL_CARDS } from './cards';

// Game constants
export const MAX_HEALTH = 30;
export const MAX_MANA = 10;
export const MAX_HAND_SIZE = 10;
export const MAX_BOARD_SIZE = 5;
export const STARTING_HAND_SIZE = 4;

// Game phases
export const PHASES = {
  DRAW: 'draw',
  MAIN: 'main',
  COMBAT: 'combat',
  END: 'end',
};

// Create a shuffled deck from all cards (with some duplicates for variety)
export const createGameDeck = () => {
  // Create a deck with weighted cards (more commons, fewer legendaries)
  const deck = [];
  
  ALL_CARDS.forEach(card => {
    let copies = 2;
    if (card.rarity === 'legendary') copies = 1;
    if (card.rarity === 'common') copies = 3;
    
    for (let i = 0; i < copies; i++) {
      deck.push({ ...card, instanceId: `${card.id}-${i}-${Math.random()}` });
    }
  });
  
  // Shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  
  return deck;
};

// Create initial game state
export const createInitialGameState = () => {
  const playerDeck = createGameDeck();
  const enemyDeck = createGameDeck();
  
  // Draw starting hands
  const playerHand = playerDeck.splice(0, STARTING_HAND_SIZE);
  const enemyHand = enemyDeck.splice(0, STARTING_HAND_SIZE);
  
  return {
    turn: 1,
    currentPlayer: 'player', // 'player' or 'enemy'
    phase: PHASES.MAIN,
    gameOver: false,
    winner: null,
    
    player: {
      health: MAX_HEALTH,
      maxMana: 1,
      currentMana: 1,
      deck: playerDeck,
      hand: playerHand,
      board: [],
    },
    
    enemy: {
      health: MAX_HEALTH,
      maxMana: 1,
      currentMana: 1,
      deck: enemyDeck,
      hand: enemyHand,
      board: [],
    },
    
    selectedCard: null,
    selectedAttacker: null,
    targetingMode: null, // 'play_creature', 'attack', 'spell_target'
    message: 'Your turn! Play a card or attack.',
    lastAction: null,
  };
};

// Check if a card can be played
export const canPlayCard = (gameState, card, player = 'player') => {
  const playerState = gameState[player];
  
  if (playerState.currentMana < card.cost) return false;
  if (card.type === CARD_TYPES.CREATURE && playerState.board.length >= MAX_BOARD_SIZE) return false;
  
  return true;
};

// Play a creature card
export const playCreature = (gameState, card, player = 'player') => {
  const newState = { ...gameState };
  const playerState = { ...newState[player] };
  
  // Remove from hand
  playerState.hand = playerState.hand.filter(c => c.instanceId !== card.instanceId);
  
  // Add to board with combat state
  const boardCreature = {
    ...card,
    currentHealth: card.health,
    canAttack: false, // Summoning sickness (unless has Rush)
    hasAttacked: false,
    isFrozen: false,
    hasShield: card.effect?.includes('Shield') || card.effect?.includes('Divine Shield'),
    hasStealth: card.effect?.includes('Stealth'),
  };
  
  // Rush ability - can attack immediately
  if (card.effect?.includes('Rush')) {
    boardCreature.canAttack = true;
  }
  
  playerState.board = [...playerState.board, boardCreature];
  playerState.currentMana -= card.cost;
  
  newState[player] = playerState;
  newState.message = `${player === 'player' ? 'You' : 'Enemy'} played ${card.name}!`;
  newState.lastAction = { type: 'play', card, player };
  
  // Handle summon effects
  return handleSummonEffects(newState, boardCreature, player);
};

// Handle creature summon effects
const handleSummonEffects = (gameState, creature, player) => {
  const newState = { ...gameState };
  const opponent = player === 'player' ? 'enemy' : 'player';
  
  // Ember Sprite - deal 1 damage to random enemy creature
  if (creature.name === 'Ember Sprite' && newState[opponent].board.length > 0) {
    const randomIndex = Math.floor(Math.random() * newState[opponent].board.length);
    newState[opponent].board = [...newState[opponent].board];
    newState[opponent].board[randomIndex] = {
      ...newState[opponent].board[randomIndex],
      currentHealth: newState[opponent].board[randomIndex].currentHealth - 1
    };
    newState.message += ' Deals 1 damage to enemy creature!';
    newState[opponent].board = newState[opponent].board.filter(c => c.currentHealth > 0);
  }
  
  // Radiant Angel - heal all allies
  if (creature.name === 'Radiant Angel') {
    newState[player] = { ...newState[player] };
    newState[player].board = newState[player].board.map(c => ({
      ...c,
      currentHealth: Math.min(c.health, c.currentHealth + 3)
    }));
    newState[player].health = Math.min(MAX_HEALTH, newState[player].health + 3);
    newState.message += ' Heals all allies for 3!';
  }
  
  return newState;
};

// Play a spell card
export const playSpell = (gameState, card, target = null, player = 'player') => {
  let newState = { ...gameState };
  const playerState = { ...newState[player] };
  const opponent = player === 'player' ? 'enemy' : 'player';
  
  // Remove from hand and pay mana
  playerState.hand = playerState.hand.filter(c => c.instanceId !== card.instanceId);
  playerState.currentMana -= card.cost;
  newState[player] = playerState;
  
  newState.message = `${player === 'player' ? 'You' : 'Enemy'} cast ${card.name}!`;
  newState.lastAction = { type: 'spell', card, player };
  
  // Handle spell effects
  switch (card.name) {
    case 'Fireball':
      if (target) {
        if (target === 'enemy_hero') {
          newState[opponent] = { ...newState[opponent], health: newState[opponent].health - 5 };
          newState.message += ' Deals 5 damage to enemy hero!';
        } else if (target.instanceId) {
          newState[opponent] = { ...newState[opponent] };
          newState[opponent].board = newState[opponent].board.map(c => 
            c.instanceId === target.instanceId ? { ...c, currentHealth: c.currentHealth - 5 } : c
          ).filter(c => c.currentHealth > 0);
          newState.message += ` Deals 5 damage to ${target.name}!`;
        }
      }
      break;
      
    case 'Inferno Wave':
      newState[opponent] = { ...newState[opponent] };
      newState[opponent].board = newState[opponent].board.map(c => ({
        ...c,
        currentHealth: c.currentHealth - 3
      })).filter(c => c.currentHealth > 0);
      newState.message += ' Deals 3 damage to all enemies!';
      break;
      
    case 'Lightning Bolt':
      if (target) {
        if (target === 'enemy_hero') {
          newState[opponent] = { ...newState[opponent], health: newState[opponent].health - 3 };
        } else if (target.instanceId) {
          newState[opponent] = { ...newState[opponent] };
          newState[opponent].board = newState[opponent].board.map(c => 
            c.instanceId === target.instanceId ? { ...c, currentHealth: c.currentHealth - 3 } : c
          ).filter(c => c.currentHealth > 0);
        }
      }
      // Draw a card
      if (newState[player].deck.length > 0) {
        const drawnCard = newState[player].deck[0];
        newState[player] = { 
          ...newState[player],
          deck: newState[player].deck.slice(1),
          hand: [...newState[player].hand, drawnCard].slice(0, MAX_HAND_SIZE)
        };
        newState.message += ' You draw a card!';
      }
      break;
      
    case 'Holy Light':
      if (target === 'player_hero') {
        newState[player] = { ...newState[player], health: Math.min(MAX_HEALTH, newState[player].health + 5) };
        newState.message += ' Heals hero for 5!';
      } else if (target?.instanceId) {
        newState[player] = { ...newState[player] };
        newState[player].board = newState[player].board.map(c =>
          c.instanceId === target.instanceId ? { ...c, currentHealth: Math.min(c.health, c.currentHealth + 5) } : c
        );
        newState.message += ` Heals ${target.name} for 5!`;
      }
      break;
      
    case 'Wild Growth':
      if (target?.instanceId) {
        newState[player] = { ...newState[player] };
        newState[player].board = newState[player].board.map(c =>
          c.instanceId === target.instanceId ? { 
            ...c, 
            attack: c.attack + 2, 
            health: c.health + 2,
            currentHealth: c.currentHealth + 2 
          } : c
        );
        newState.message += ` Gives ${target.name} +2/+2!`;
      }
      break;
      
    case 'Soul Drain':
      if (target?.instanceId && target.attack <= 4) {
        newState[opponent] = { ...newState[opponent] };
        newState[opponent].board = newState[opponent].board.filter(c => c.instanceId !== target.instanceId);
        newState.message += ` Destroys ${target.name}!`;
      }
      break;
      
    case 'Frozen Tomb':
      newState[opponent] = { ...newState[opponent] };
      newState[opponent].board = newState[opponent].board.map(c => ({ ...c, isFrozen: true, canAttack: false }));
      newState.message += ' Freezes all enemy creatures!';
      break;
      
    case 'Tidal Surge':
      if (target?.instanceId) {
        // Return creature to hand
        const creature = newState[opponent].board.find(c => c.instanceId === target.instanceId);
        if (creature) {
          newState[opponent] = { ...newState[opponent] };
          newState[opponent].board = newState[opponent].board.filter(c => c.instanceId !== target.instanceId);
          if (newState[opponent].hand.length < MAX_HAND_SIZE) {
            newState[opponent].hand = [...newState[opponent].hand, { ...creature, currentHealth: creature.health }];
          }
          newState.message += ` Returns ${target.name} to hand!`;
        }
      }
      break;
      
    case 'Arcane Blast':
      const damage = newState.lastAction?.type === 'spell' ? 4 : 2;
      if (target === 'enemy_hero') {
        newState[opponent] = { ...newState[opponent], health: newState[opponent].health - damage };
      } else if (target?.instanceId) {
        newState[opponent] = { ...newState[opponent] };
        newState[opponent].board = newState[opponent].board.map(c => 
          c.instanceId === target.instanceId ? { ...c, currentHealth: c.currentHealth - damage } : c
        ).filter(c => c.currentHealth > 0);
      }
      newState.message += ` Deals ${damage} damage!`;
      break;
      
    case 'Thunderstorm':
      // Damage all creatures
      newState.player = { ...newState.player };
      newState.enemy = { ...newState.enemy };
      newState.player.board = newState.player.board.map(c => ({
        ...c, currentHealth: c.currentHealth - 2
      })).filter(c => c.currentHealth > 0);
      newState.enemy.board = newState.enemy.board.map(c => ({
        ...c, currentHealth: c.currentHealth - 2
      })).filter(c => c.currentHealth > 0);
      // Stun random enemy
      if (newState[opponent].board.length > 0) {
        const randomIndex = Math.floor(Math.random() * newState[opponent].board.length);
        newState[opponent].board[randomIndex] = {
          ...newState[opponent].board[randomIndex],
          isFrozen: true
        };
      }
      newState.message += ' Deals 2 damage to all creatures!';
      break;
      
    case 'Divine Judgement':
      newState.player = { ...newState.player };
      newState.enemy = { ...newState.enemy };
      newState.player.board = newState.player.board.filter(c => c.attack < 5);
      newState.enemy.board = newState.enemy.board.filter(c => c.attack < 5);
      newState.message += ' Destroys all creatures with 5+ attack!';
      break;
      
    case "Nature's Blessing":
      // Summon two 2/2 sprites
      const sprite1 = {
        id: 100,
        instanceId: `sprite-${Math.random()}`,
        name: 'Forest Sprite',
        type: CARD_TYPES.CREATURE,
        color: 'NATURE',
        cost: 0,
        attack: 2,
        health: 2,
        currentHealth: 2,
        effect: '',
        rarity: 'common',
        canAttack: false,
        hasAttacked: false,
      };
      const sprite2 = { ...sprite1, instanceId: `sprite-${Math.random()}` };
      
      newState[player] = { ...newState[player] };
      const spotsAvailable = MAX_BOARD_SIZE - newState[player].board.length;
      const spritesToAdd = [sprite1, sprite2].slice(0, spotsAvailable);
      newState[player].board = [...newState[player].board, ...spritesToAdd];
      newState.message += ` Summons ${spritesToAdd.length} Forest Sprite(s)!`;
      break;
      
    case 'Dark Ritual':
      // Need to sacrifice a creature - for AI, pick weakest
      if (newState[player].board.length > 0) {
        const weakest = [...newState[player].board].sort((a, b) => a.attack - b.attack)[0];
        newState[player] = { ...newState[player] };
        newState[player].board = newState[player].board.filter(c => c.instanceId !== weakest.instanceId);
        // Draw 2 cards
        const cardsToDraw = Math.min(2, newState[player].deck.length);
        const drawnCards = newState[player].deck.slice(0, cardsToDraw);
        newState[player].deck = newState[player].deck.slice(cardsToDraw);
        newState[player].hand = [...newState[player].hand, ...drawnCards].slice(0, MAX_HAND_SIZE);
        newState.message += ` Sacrifices ${weakest.name} to draw ${cardsToDraw} cards!`;
      }
      break;
  }
  
  return checkGameOver(newState);
};

// Attack with a creature
export const attackWithCreature = (gameState, attacker, target, player = 'player') => {
  let newState = { ...gameState };
  const opponent = player === 'player' ? 'enemy' : 'player';
  
  // Mark attacker as having attacked
  newState[player] = { ...newState[player] };
  newState[player].board = newState[player].board.map(c =>
    c.instanceId === attacker.instanceId ? { ...c, hasAttacked: true, canAttack: false, hasStealth: false } : c
  );
  
  if (target === 'enemy_hero') {
    // Attack the enemy hero
    let damage = attacker.attack;
    
    // Inferno Dragon - deal 2 damage to all enemies when attacking
    if (attacker.name === 'Inferno Dragon') {
      newState[opponent] = { ...newState[opponent] };
      newState[opponent].board = newState[opponent].board.map(c => ({
        ...c,
        currentHealth: c.currentHealth - 2
      })).filter(c => c.currentHealth > 0);
      newState.message = `${attacker.name} attacks for ${damage} and burns all enemies for 2!`;
    } else {
      newState.message = `${attacker.name} attacks enemy hero for ${damage}!`;
    }
    
    newState[opponent] = { ...newState[opponent], health: newState[opponent].health - damage };
    
    // Nightmare Beast - heal for damage dealt
    if (attacker.name === 'Nightmare Beast') {
      newState[player] = { ...newState[player], health: Math.min(MAX_HEALTH, newState[player].health + damage) };
      newState.message += ` Heals ${player === 'player' ? 'you' : 'enemy'} for ${damage}!`;
    }
  } else {
    // Attack a creature
    const defender = target;
    let attackerDamage = attacker.attack;
    let defenderDamage = defender.attack;
    
    // Shield reduces damage by 1
    if (defender.hasShield) {
      attackerDamage = Math.max(0, attackerDamage - 1);
    }
    if (attacker.hasShield) {
      defenderDamage = Math.max(0, defenderDamage - 1);
    }
    
    // Apply damage
    newState[opponent] = { ...newState[opponent] };
    newState[opponent].board = newState[opponent].board.map(c =>
      c.instanceId === defender.instanceId ? { ...c, currentHealth: c.currentHealth - attackerDamage } : c
    ).filter(c => c.currentHealth > 0);
    
    newState[player].board = newState[player].board.map(c =>
      c.instanceId === attacker.instanceId ? { ...c, currentHealth: c.currentHealth - defenderDamage } : c
    ).filter(c => c.currentHealth > 0);
    
    newState.message = `${attacker.name} attacks ${defender.name}!`;
    
    // Nightmare Beast heal
    if (attacker.name === 'Nightmare Beast') {
      newState[player] = { ...newState[player], health: Math.min(MAX_HEALTH, newState[player].health + attackerDamage) };
    }
  }
  
  newState.lastAction = { type: 'attack', attacker, target, player };
  return checkGameOver(newState);
};

// End turn
export const endTurn = (gameState, player = 'player') => {
  let newState = { ...gameState };
  const opponent = player === 'player' ? 'enemy' : 'player';
  
  // End of turn effects
  newState[player] = { ...newState[player] };
  newState[player].board = newState[player].board.map(creature => {
    let updated = { ...creature };
    
    // Ancient Treant - heal hero
    if (creature.name === 'Ancient Treant') {
      newState[player].health = Math.min(MAX_HEALTH, newState[player].health + 2);
    }
    
    return updated;
  });
  
  // Switch to opponent's turn
  newState.currentPlayer = opponent;
  newState.turn = opponent === 'player' ? newState.turn + 1 : newState.turn;
  
  // Increase mana (up to 10)
  const newMaxMana = Math.min(MAX_MANA, newState.turn);
  newState[opponent] = { 
    ...newState[opponent],
    maxMana: newMaxMana,
    currentMana: newMaxMana,
  };
  
  // Draw a card
  if (newState[opponent].deck.length > 0 && newState[opponent].hand.length < MAX_HAND_SIZE) {
    const drawnCard = newState[opponent].deck[0];
    newState[opponent].deck = newState[opponent].deck.slice(1);
    newState[opponent].hand = [...newState[opponent].hand, drawnCard];
  }
  
  // Reset creatures - unfreeze and allow attacking
  newState[opponent].board = newState[opponent].board.map(c => ({
    ...c,
    canAttack: !c.isFrozen,
    hasAttacked: false,
    isFrozen: false, // Unfreeze after a turn
  }));
  
  newState.selectedCard = null;
  newState.selectedAttacker = null;
  newState.targetingMode = null;
  newState.message = opponent === 'player' ? 'Your turn!' : 'Enemy turn...';
  
  return newState;
};

// Check for game over
const checkGameOver = (gameState) => {
  const newState = { ...gameState };
  
  if (newState.player.health <= 0) {
    newState.gameOver = true;
    newState.winner = 'enemy';
    newState.message = 'You were defeated!';
  } else if (newState.enemy.health <= 0) {
    newState.gameOver = true;
    newState.winner = 'player';
    newState.message = 'Victory! You won!';
  }
  
  return newState;
};

// AI Logic
export const getAIAction = (gameState) => {
  const enemy = gameState.enemy;
  const player = gameState.player;
  
  // Priority 1: Play creatures if we can
  const playableCreatures = enemy.hand
    .filter(c => c.type === CARD_TYPES.CREATURE && canPlayCard(gameState, c, 'enemy'))
    .sort((a, b) => b.cost - a.cost); // Play biggest creature we can afford
  
  if (playableCreatures.length > 0 && enemy.board.length < MAX_BOARD_SIZE) {
    return { action: 'play_creature', card: playableCreatures[0] };
  }
  
  // Priority 2: Attack with creatures
  const attackers = enemy.board.filter(c => c.canAttack && !c.hasAttacked && !c.isFrozen);
  
  for (const attacker of attackers) {
    // Check if we can kill a threat
    const killableTargets = player.board.filter(c => 
      c.currentHealth <= attacker.attack && !c.hasStealth
    ).sort((a, b) => b.attack - a.attack);
    
    if (killableTargets.length > 0) {
      return { action: 'attack', attacker, target: killableTargets[0] };
    }
    
    // Otherwise, if we have lethal, go face
    if (player.health <= attacker.attack) {
      return { action: 'attack', attacker, target: 'enemy_hero' };
    }
    
    // If board is empty or we're ahead, go face
    if (player.board.length === 0 || enemy.board.length > player.board.length) {
      return { action: 'attack', attacker, target: 'enemy_hero' };
    }
    
    // Trade with something
    const tradeTargets = player.board.filter(c => !c.hasStealth);
    if (tradeTargets.length > 0) {
      return { action: 'attack', attacker, target: tradeTargets[0] };
    }
  }
  
  // Priority 3: Play damage spells
  const damageSpells = enemy.hand.filter(c => 
    c.type === CARD_TYPES.SPELL && 
    canPlayCard(gameState, c, 'enemy') &&
    ['Fireball', 'Lightning Bolt', 'Arcane Blast', 'Inferno Wave', 'Thunderstorm'].includes(c.name)
  );
  
  for (const spell of damageSpells) {
    if (spell.name === 'Fireball' && player.board.length > 0) {
      const target = [...player.board].sort((a, b) => b.attack - a.attack)[0];
      return { action: 'play_spell', card: spell, target };
    }
    if (spell.name === 'Fireball' && player.health <= 5) {
      return { action: 'play_spell', card: spell, target: 'enemy_hero' };
    }
    if (['Inferno Wave', 'Thunderstorm'].includes(spell.name) && player.board.length >= 2) {
      return { action: 'play_spell', card: spell, target: null };
    }
    if (spell.name === 'Lightning Bolt') {
      if (player.board.length > 0) {
        const target = [...player.board].sort((a, b) => b.attack - a.attack)[0];
        return { action: 'play_spell', card: spell, target };
      }
      return { action: 'play_spell', card: spell, target: 'enemy_hero' };
    }
  }
  
  // Priority 4: Buff spells
  const buffSpells = enemy.hand.filter(c =>
    c.type === CARD_TYPES.SPELL &&
    canPlayCard(gameState, c, 'enemy') &&
    c.name === 'Wild Growth'
  );
  
  if (buffSpells.length > 0 && enemy.board.length > 0) {
    const bestTarget = [...enemy.board].sort((a, b) => b.attack - a.attack)[0];
    return { action: 'play_spell', card: buffSpells[0], target: bestTarget };
  }
  
  // Priority 5: Removal spells
  if (player.board.length > 0) {
    const soulDrain = enemy.hand.find(c => c.name === 'Soul Drain' && canPlayCard(gameState, c, 'enemy'));
    if (soulDrain) {
      const target = player.board.find(c => c.attack <= 4 && !c.hasStealth);
      if (target) {
        return { action: 'play_spell', card: soulDrain, target };
      }
    }
    
    const tidalSurge = enemy.hand.find(c => c.name === 'Tidal Surge' && canPlayCard(gameState, c, 'enemy'));
    if (tidalSurge) {
      const target = [...player.board].filter(c => !c.hasStealth).sort((a, b) => b.cost - a.cost)[0];
      if (target) {
        return { action: 'play_spell', card: tidalSurge, target };
      }
    }
  }
  
  // End turn
  return { action: 'end_turn' };
};
