import { useState } from 'react';
import './Deck.css';

const Deck = ({ cardsRemaining, onDraw, disabled }) => {
  const [isDrawing, setIsDrawing] = useState(false);

  const handleDraw = () => {
    if (disabled || isDrawing || cardsRemaining === 0) return;
    
    setIsDrawing(true);
    
    // Trigger draw animation
    setTimeout(() => {
      onDraw();
      setIsDrawing(false);
    }, 300);
  };

  // Create stacked deck visual (show up to 5 cards in stack)
  const stackCount = Math.min(cardsRemaining, 5);
  const stackCards = Array.from({ length: stackCount }, (_, i) => i);

  return (
    <div className="deck-container">
      <div 
        className={`deck ${isDrawing ? 'drawing' : ''} ${cardsRemaining === 0 ? 'empty' : ''}`}
        onClick={handleDraw}
      >
        {stackCards.map((i) => (
          <div 
            key={i} 
            className="deck__card"
            style={{
              transform: `translateY(${-i * 2}px) translateX(${-i * 1}px)`,
              zIndex: stackCount - i,
            }}
          >
            <div className="deck__card-back">
              <div className="deck__pattern">
                <div className="deck__logo">⚔️</div>
                <div className="deck__ornament top-left"></div>
                <div className="deck__ornament top-right"></div>
                <div className="deck__ornament bottom-left"></div>
                <div className="deck__ornament bottom-right"></div>
              </div>
            </div>
          </div>
        ))}
        
        {/* Flying card animation */}
        {isDrawing && (
          <div className="deck__flying-card">
            <div className="deck__card-back">
              <div className="deck__pattern">
                <div className="deck__logo">⚔️</div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="deck__info">
        <span className="deck__count">{cardsRemaining}</span>
        <span className="deck__label">cards</span>
      </div>
      
      {cardsRemaining > 0 && !disabled && (
        <button className="deck__draw-button" onClick={handleDraw}>
          Draw Card
        </button>
      )}
    </div>
  );
};

export default Deck;
