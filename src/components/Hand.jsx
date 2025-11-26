import Card from './Card';
import './Hand.css';

const Hand = ({ cards, onCardClick }) => {
  const getCardTransform = (index, total) => {
    const middle = (total - 1) / 2;
    const offset = index - middle;
    
    // Fan the cards out
    const rotation = offset * 5; // degrees of rotation
    const translateY = Math.abs(offset) * 15; // cards at edges are higher
    const translateX = offset * 5; // slight horizontal offset
    
    return {
      transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotation}deg)`,
      zIndex: index,
    };
  };

  return (
    <div className="hand">
      <div className="hand__cards">
        {cards.map((card, index) => (
          <div 
            key={`${card.id}-${index}`}
            className="hand__card-wrapper"
            style={getCardTransform(index, cards.length)}
          >
            <Card 
              card={card} 
              onClick={() => onCardClick && onCardClick(card, index)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Hand;
