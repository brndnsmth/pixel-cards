import { useState, useRef } from 'react';
import { CARD_TYPES, CARD_COLORS, RARITIES } from '../data/cards';
import './Card.css';

const Card = ({ 
  card, 
  isDrawing = false, 
  style = {}, 
  onClick,
  isSelected = false,
  isPlayable = true,
  isTargetable = false,
  isOnBoard = false,
  canAttack = false,
  size = 'normal' // 'normal', 'small', 'tiny'
}) => {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  const colors = CARD_COLORS[card.color];

  const handleMouseMove = (e) => {
    if (!cardRef.current || size === 'tiny') return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -15;
    const rotateY = ((x - centerX) / centerX) * 15;
    
    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const getRarityClass = () => {
    switch (card.rarity) {
      case RARITIES.LEGENDARY: return 'rarity-legendary';
      case RARITIES.EPIC: return 'rarity-epic';
      case RARITIES.RARE: return 'rarity-rare';
      case RARITIES.UNCOMMON: return 'rarity-uncommon';
      default: return 'rarity-common';
    }
  };

  const cardStyle = {
    '--card-primary': colors.primary,
    '--card-secondary': colors.secondary,
    '--card-glow': colors.glow,
    '--rotate-x': `${rotation.x}deg`,
    '--rotate-y': `${rotation.y}deg`,
    '--pointer-x': `${50 + rotation.y * 2}%`,
    '--pointer-y': `${50 + rotation.x * 2}%`,
    ...style,
  };

  const sizeClass = size === 'small' ? 'card--small' : size === 'tiny' ? 'card--tiny' : '';

  return (
    <div
      ref={cardRef}
      className={`card ${getRarityClass()} ${card.type} ${isHovered ? 'hovered' : ''} ${isDrawing ? 'drawing' : ''} ${isSelected ? 'selected' : ''} ${!isPlayable ? 'unplayable' : ''} ${isTargetable ? 'targetable' : ''} ${isOnBoard ? 'on-board' : ''} ${canAttack ? 'can-attack' : ''} ${sizeClass} ${card.isFrozen ? 'frozen' : ''}`}
      style={cardStyle}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onClick={onClick}
    >
      <div className="card__inner">
        {/* Card Frame */}
        <div className="card__frame">
          {/* Cost */}
          <div className="card__cost">
            <span className="cost-value">{card.cost}</span>
          </div>

          {/* Card Name */}
          <div className="card__name">
            <span>{card.name}</span>
          </div>

          {/* Card Type Badge */}
          <div className="card__type-badge">
            {card.type === CARD_TYPES.CREATURE ? '⚔️' : '✨'}
          </div>

          {/* Art Area (Placeholder) */}
          <div className="card__art">
            <div className="card__art-placeholder">
              <span className="pixel-icon">
                {card.type === CARD_TYPES.CREATURE ? '🐉' : '🔮'}
              </span>
            </div>
          </div>

          {/* Stats (for creatures) */}
          {card.type === CARD_TYPES.CREATURE && (
            <div className="card__stats">
              <div className="stat attack">
                <span className="stat-icon">⚔</span>
                <span className="stat-value">{card.attack}</span>
              </div>
              <div className={`stat health ${card.currentHealth !== undefined && card.currentHealth < card.health ? 'damaged' : ''}`}>
                <span className="stat-icon">❤</span>
                <span className="stat-value">{card.currentHealth !== undefined ? card.currentHealth : card.health}</span>
              </div>
            </div>
          )}

          {/* Effect Text */}
          {size !== 'tiny' && (
            <div className="card__effect">
              <p>{card.effect}</p>
            </div>
          )}

          {/* Rarity Indicator */}
          <div className="card__rarity">
            {card.rarity === RARITIES.LEGENDARY && '★★★'}
            {card.rarity === RARITIES.EPIC && '★★'}
            {card.rarity === RARITIES.RARE && '★'}
            {card.rarity === RARITIES.UNCOMMON && '◆'}
            {card.rarity === RARITIES.COMMON && '●'}
          </div>
          
          {/* Status indicators */}
          {card.isFrozen && <div className="card__status frozen-indicator">❄️</div>}
          {card.hasShield && <div className="card__status shield-indicator">🛡️</div>}
          {card.hasStealth && <div className="card__status stealth-indicator">👁️</div>}
        </div>

        {/* Holographic Effects Layer */}
        <div className="card__shine"></div>
        <div className="card__glare"></div>
      </div>
    </div>
  );
};

export default Card;
