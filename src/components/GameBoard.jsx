import { useState, useEffect, useCallback } from 'react';
import Card from './Card';
import { CARD_TYPES } from '../data/cards';
import {
  createInitialGameState,
  canPlayCard,
  playCreature,
  playSpell,
  attackWithCreature,
  endTurn,
  getAIAction,
  MAX_HEALTH,
} from '../data/gameLogic';
import './GameBoard.css';

const GameBoard = ({ onBackToMenu }) => {
  const [gameState, setGameState] = useState(createInitialGameState);
  const [selectedHandCard, setSelectedHandCard] = useState(null);
  const [selectedAttacker, setSelectedAttacker] = useState(null);
  const [targetingMode, setTargetingMode] = useState(null); // 'spell', 'attack'
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [actionLog, setActionLog] = useState(['Game started!']);

  const addToLog = useCallback((message) => {
    setActionLog(prev => [...prev.slice(-4), message]);
  }, []);

  // AI Turn Logic
  useEffect(() => {
    if (gameState.currentPlayer === 'enemy' && !gameState.gameOver) {
      setIsAIThinking(true);
      
      const runAITurn = async () => {
        let currentState = gameState;
        
        // AI takes actions with delays for visibility
        const executeAction = () => {
          const action = getAIAction(currentState);
          
          if (action.action === 'play_creature') {
            currentState = playCreature(currentState, action.card, 'enemy');
            addToLog(`Enemy plays ${action.card.name}`);
            setGameState(currentState);
            setTimeout(executeAction, 1000);
          } else if (action.action === 'play_spell') {
            currentState = playSpell(currentState, action.card, action.target, 'enemy');
            addToLog(`Enemy casts ${action.card.name}`);
            setGameState(currentState);
            setTimeout(executeAction, 1000);
          } else if (action.action === 'attack') {
            const targetName = action.target === 'enemy_hero' ? 'your hero' : action.target.name;
            currentState = attackWithCreature(currentState, action.attacker, action.target, 'enemy');
            addToLog(`${action.attacker.name} attacks ${targetName}`);
            setGameState(currentState);
            setTimeout(executeAction, 800);
          } else {
            // End turn
            currentState = endTurn(currentState, 'enemy');
            addToLog('Enemy ends turn');
            setGameState(currentState);
            setIsAIThinking(false);
          }
        };
        
        setTimeout(executeAction, 1000);
      };
      
      runAITurn();
    }
  }, [gameState.currentPlayer, gameState.gameOver, addToLog]);

  const handleHandCardClick = (card, index) => {
    if (gameState.currentPlayer !== 'player' || gameState.gameOver) return;
    
    if (!canPlayCard(gameState, card, 'player')) {
      addToLog(`Not enough mana to play ${card.name}`);
      return;
    }
    
    if (selectedHandCard?.instanceId === card.instanceId) {
      // Deselect
      setSelectedHandCard(null);
      setTargetingMode(null);
    } else {
      setSelectedHandCard(card);
      setSelectedAttacker(null);
      
      // Check if spell needs a target
      if (card.type === CARD_TYPES.SPELL) {
        const needsTarget = ['Fireball', 'Lightning Bolt', 'Holy Light', 'Wild Growth', 'Soul Drain', 'Tidal Surge', 'Arcane Blast'].includes(card.name);
        if (needsTarget) {
          setTargetingMode('spell');
          addToLog(`Select a target for ${card.name}`);
        } else {
          // Cast immediately
          const newState = playSpell(gameState, card, null, 'player');
          setGameState(newState);
          setSelectedHandCard(null);
          addToLog(`You cast ${card.name}`);
        }
      } else {
        // Play creature immediately
        const newState = playCreature(gameState, card, 'player');
        setGameState(newState);
        setSelectedHandCard(null);
        addToLog(`You summon ${card.name}`);
      }
    }
  };

  const handleBoardCreatureClick = (creature, owner) => {
    if (gameState.currentPlayer !== 'player' || gameState.gameOver) return;
    
    // Targeting mode for spells
    if (targetingMode === 'spell' && selectedHandCard) {
      const isHealSpell = ['Holy Light', 'Wild Growth'].includes(selectedHandCard.name);
      const isDamageSpell = ['Fireball', 'Lightning Bolt', 'Arcane Blast'].includes(selectedHandCard.name);
      const isRemovalSpell = ['Soul Drain', 'Tidal Surge'].includes(selectedHandCard.name);
      
      if (isHealSpell && owner === 'player') {
        const newState = playSpell(gameState, selectedHandCard, creature, 'player');
        setGameState(newState);
        addToLog(`${selectedHandCard.name} targets ${creature.name}`);
      } else if ((isDamageSpell || isRemovalSpell) && owner === 'enemy' && !creature.hasStealth) {
        const newState = playSpell(gameState, selectedHandCard, creature, 'player');
        setGameState(newState);
        addToLog(`${selectedHandCard.name} targets ${creature.name}`);
      } else {
        addToLog('Invalid target');
        return;
      }
      
      setSelectedHandCard(null);
      setTargetingMode(null);
      return;
    }
    
    // Attack mode
    if (selectedAttacker && owner === 'enemy' && !creature.hasStealth) {
      const newState = attackWithCreature(gameState, selectedAttacker, creature, 'player');
      setGameState(newState);
      addToLog(`${selectedAttacker.name} attacks ${creature.name}`);
      setSelectedAttacker(null);
      setTargetingMode(null);
      return;
    }
    
    // Select attacker
    if (owner === 'player' && creature.canAttack && !creature.hasAttacked && !creature.isFrozen) {
      setSelectedAttacker(creature);
      setSelectedHandCard(null);
      setTargetingMode('attack');
      addToLog(`${creature.name} ready to attack`);
    }
  };

  const handleEnemyHeroClick = () => {
    if (gameState.currentPlayer !== 'player' || gameState.gameOver) return;
    
    // Spell targeting
    if (targetingMode === 'spell' && selectedHandCard) {
      const canTargetHero = ['Fireball', 'Lightning Bolt', 'Arcane Blast'].includes(selectedHandCard.name);
      if (canTargetHero) {
        const newState = playSpell(gameState, selectedHandCard, 'enemy_hero', 'player');
        setGameState(newState);
        addToLog(`${selectedHandCard.name} hits enemy hero!`);
        setSelectedHandCard(null);
        setTargetingMode(null);
      }
      return;
    }
    
    // Attack with creature
    if (selectedAttacker) {
      const newState = attackWithCreature(gameState, selectedAttacker, 'enemy_hero', 'player');
      setGameState(newState);
      addToLog(`${selectedAttacker.name} attacks enemy hero!`);
      setSelectedAttacker(null);
      setTargetingMode(null);
    }
  };

  const handlePlayerHeroClick = () => {
    if (gameState.currentPlayer !== 'player' || gameState.gameOver) return;
    
    // Heal spell targeting
    if (targetingMode === 'spell' && selectedHandCard?.name === 'Holy Light') {
      const newState = playSpell(gameState, selectedHandCard, 'player_hero', 'player');
      setGameState(newState);
      addToLog('Holy Light heals your hero!');
      setSelectedHandCard(null);
      setTargetingMode(null);
    }
  };

  const handleEndTurn = () => {
    if (gameState.currentPlayer !== 'player' || gameState.gameOver) return;
    
    const newState = endTurn(gameState, 'player');
    setGameState(newState);
    setSelectedHandCard(null);
    setSelectedAttacker(null);
    setTargetingMode(null);
    addToLog('You end your turn');
  };

  const handleNewGame = () => {
    setGameState(createInitialGameState());
    setSelectedHandCard(null);
    setSelectedAttacker(null);
    setTargetingMode(null);
    setActionLog(['New game started!']);
  };

  const cancelSelection = () => {
    setSelectedHandCard(null);
    setSelectedAttacker(null);
    setTargetingMode(null);
  };

  const { player, enemy } = gameState;

  return (
    <div className="game-board">
      {/* Enemy Area */}
      <div className="game-area enemy-area">
        {/* Enemy Info */}
        <div className="player-info enemy-info">
          <div 
            className={`hero-portrait enemy-hero ${targetingMode === 'attack' || (targetingMode === 'spell' && ['Fireball', 'Lightning Bolt', 'Arcane Blast'].includes(selectedHandCard?.name)) ? 'targetable' : ''}`}
            onClick={handleEnemyHeroClick}
          >
            <span className="hero-icon">👹</span>
            <div className="health-bar">
              <div 
                className="health-fill enemy-health" 
                style={{ width: `${(enemy.health / MAX_HEALTH) * 100}%` }}
              />
              <span className="health-text">{enemy.health}/{MAX_HEALTH}</span>
            </div>
          </div>
          <div className="mana-display">
            <span className="mana-icon">💎</span>
            <span className="mana-text">{enemy.currentMana}/{enemy.maxMana}</span>
          </div>
          <div className="deck-count">
            <span className="deck-icon">📚</span>
            <span>{enemy.deck.length}</span>
          </div>
        </div>

        {/* Enemy Hand (hidden) */}
        <div className="enemy-hand">
          {enemy.hand.map((_, i) => (
            <div key={i} className="hidden-card">
              <div className="hidden-card-back">?</div>
            </div>
          ))}
        </div>
      </div>

      {/* Battlefield */}
      <div className="battlefield">
        {/* Enemy Board */}
        <div className="board-row enemy-board">
          {enemy.board.map((creature) => (
            <div key={creature.instanceId} className="board-slot">
              <Card
                card={creature}
                size="small"
                isOnBoard={true}
                isTargetable={targetingMode && !creature.hasStealth}
                onClick={() => handleBoardCreatureClick(creature, 'enemy')}
              />
            </div>
          ))}
          {enemy.board.length === 0 && (
            <div className="empty-board">Enemy Board</div>
          )}
        </div>

        {/* Divider */}
        <div className="battlefield-divider">
          <div className="turn-indicator">
            {gameState.gameOver ? (
              <span className={gameState.winner === 'player' ? 'victory' : 'defeat'}>
                {gameState.winner === 'player' ? '🏆 VICTORY!' : '💀 DEFEAT'}
              </span>
            ) : (
              <span>{gameState.currentPlayer === 'player' ? '⚔️ Your Turn' : '⏳ Enemy Turn'}</span>
            )}
          </div>
          <div className="turn-number">Turn {gameState.turn}</div>
        </div>

        {/* Player Board */}
        <div className="board-row player-board">
          {player.board.map((creature) => (
            <div key={creature.instanceId} className="board-slot">
              <Card
                card={creature}
                size="small"
                isOnBoard={true}
                isSelected={selectedAttacker?.instanceId === creature.instanceId}
                canAttack={creature.canAttack && !creature.hasAttacked && !creature.isFrozen && gameState.currentPlayer === 'player'}
                isTargetable={targetingMode === 'spell' && ['Holy Light', 'Wild Growth'].includes(selectedHandCard?.name)}
                onClick={() => handleBoardCreatureClick(creature, 'player')}
              />
            </div>
          ))}
          {player.board.length === 0 && (
            <div className="empty-board">Your Board</div>
          )}
        </div>
      </div>

      {/* Player Area */}
      <div className="game-area player-area">
        {/* Player Info */}
        <div className="player-info">
          <div 
            className={`hero-portrait player-hero ${targetingMode === 'spell' && selectedHandCard?.name === 'Holy Light' ? 'targetable heal' : ''}`}
            onClick={handlePlayerHeroClick}
          >
            <span className="hero-icon">🧙</span>
            <div className="health-bar">
              <div 
                className="health-fill player-health" 
                style={{ width: `${(player.health / MAX_HEALTH) * 100}%` }}
              />
              <span className="health-text">{player.health}/{MAX_HEALTH}</span>
            </div>
          </div>
          <div className="mana-display">
            <span className="mana-icon">💎</span>
            <span className="mana-text">{player.currentMana}/{player.maxMana}</span>
          </div>
          <div className="deck-count">
            <span className="deck-icon">📚</span>
            <span>{player.deck.length}</span>
          </div>
        </div>

        {/* Player Hand */}
        <div className="player-hand">
          {player.hand.map((card, index) => (
            <div key={card.instanceId} className="hand-card-wrapper">
              <Card
                card={card}
                size="small"
                isSelected={selectedHandCard?.instanceId === card.instanceId}
                isPlayable={canPlayCard(gameState, card, 'player') && gameState.currentPlayer === 'player'}
                onClick={() => handleHandCardClick(card, index)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Action Log */}
      <div className="action-log">
        {actionLog.map((msg, i) => (
          <div key={i} className="log-entry">{msg}</div>
        ))}
      </div>

      {/* Controls */}
      <div className="game-controls">
        {targetingMode && (
          <button className="control-btn cancel-btn" onClick={cancelSelection}>
            ❌ Cancel
          </button>
        )}
        {gameState.currentPlayer === 'player' && !gameState.gameOver && (
          <button className="control-btn end-turn-btn" onClick={handleEndTurn}>
            End Turn ➡️
          </button>
        )}
        {isAIThinking && (
          <div className="ai-thinking">🤔 Enemy thinking...</div>
        )}
        {gameState.gameOver && (
          <button className="control-btn new-game-btn" onClick={handleNewGame}>
            🎮 New Game
          </button>
        )}
        <button className="control-btn menu-btn" onClick={onBackToMenu}>
          📋 Menu
        </button>
      </div>

      {/* Message Display */}
      <div className="game-message">
        {gameState.message}
      </div>
    </div>
  );
};

export default GameBoard;
