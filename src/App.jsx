import { useState, useEffect } from 'react';
import Hand from './components/Hand';
import Deck from './components/Deck';
import Card from './components/Card';
import GameBoard from './components/GameBoard';
import { createDeck, drawCards } from './data/cards';
import './App.css';

function App() {
  const [gameMode, setGameMode] = useState('menu'); // 'menu', 'showcase', 'battle'
  const [deck, setDeck] = useState([]);
  const [hand, setHand] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [drawingCard, setDrawingCard] = useState(null);

  // Initialize showcase
  useEffect(() => {
    if (gameMode === 'showcase') {
      startShowcase();
    }
  }, [gameMode]);

  const startShowcase = () => {
    const newDeck = createDeck();
    const { drawn, remaining } = drawCards(newDeck, 7);
    setDeck(remaining);
    setHand(drawn);
    setSelectedCard(null);
  };

  const handleDraw = () => {
    if (deck.length === 0) return;
    
    const { drawn, remaining } = drawCards(deck, 1);
    
    setDrawingCard(drawn[0]);
    
    setTimeout(() => {
      setHand([...hand, ...drawn]);
      setDeck(remaining);
      setDrawingCard(null);
    }, 500);
  };

  const handleCardClick = (card) => {
    setSelectedCard(selectedCard?.id === card.id ? null : card);
  };

  const handleCloseModal = () => {
    setSelectedCard(null);
  };

  // Main Menu
  if (gameMode === 'menu') {
    return (
      <div className="app menu-screen">
        <div className="bg-particles">
          {Array.from({ length: 30 }).map((_, i) => (
            <div key={i} className="particle" style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 5}s`,
            }} />
          ))}
        </div>
        
        <div className="menu-container">
          <h1 className="menu-title">✨ Pixel Cards ✨</h1>
          <p className="menu-subtitle">A Retro Card Battle Game</p>
          
          <div className="menu-buttons">
            <button 
              className="menu-button battle"
              onClick={() => setGameMode('battle')}
            >
              ⚔️ Battle AI
              <span className="button-desc">Play a strategic card game against AI</span>
            </button>
            
            <button 
              className="menu-button showcase"
              onClick={() => setGameMode('showcase')}
            >
              🃏 Card Showcase
              <span className="button-desc">View cards and holographic effects</span>
            </button>
          </div>
          
          <div className="menu-footer">
            <p>Built with Claude Opus 4.5</p>
          </div>
        </div>
      </div>
    );
  }

  // Battle Mode
  if (gameMode === 'battle') {
    return <GameBoard onBackToMenu={() => setGameMode('menu')} />;
  }

  // Showcase Mode
  return (
    <div className="app">
      {/* Background particles */}
      <div className="bg-particles">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${5 + Math.random() * 5}s`,
          }} />
        ))}
      </div>

      {/* Header */}
      <header className="header">
        <h1 className="title">✨ Pixel Cards ✨</h1>
        <p className="subtitle">Hover over cards to see the holographic effect!</p>
      </header>

      {/* Main showcase area */}
      <main className="showcase-area">
        {/* Deck area */}
        <div className="deck-area">
          <Deck 
            cardsRemaining={deck.length}
            onDraw={handleDraw}
            disabled={hand.length >= 10}
          />
        </div>

        {/* Drawing card animation */}
        {drawingCard && (
          <div className="drawing-card-overlay">
            <Card card={drawingCard} isDrawing={true} />
          </div>
        )}

        {/* Hand area */}
        <div className="hand-area">
          <Hand cards={hand} onCardClick={handleCardClick} />
        </div>
      </main>

      {/* Controls */}
      <div className="controls">
        <button className="control-button back" onClick={() => setGameMode('menu')}>
          ← Menu
        </button>
        <button className="control-button shuffle" onClick={startShowcase}>
          🔄 Shuffle
        </button>
        <div className="hand-count">
          Hand: {hand.length}/10
        </div>
      </div>

      {/* Card detail modal */}
      {selectedCard && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card">
              <Card card={selectedCard} />
            </div>
            <div className="modal-info">
              <h2>{selectedCard.name}</h2>
              <div className="modal-details">
                <p><strong>Type:</strong> {selectedCard.type}</p>
                <p><strong>Color:</strong> {selectedCard.color}</p>
                <p><strong>Cost:</strong> {selectedCard.cost}</p>
                {selectedCard.attack && <p><strong>Attack:</strong> {selectedCard.attack}</p>}
                {selectedCard.health && <p><strong>Health:</strong> {selectedCard.health}</p>}
                <p><strong>Rarity:</strong> {selectedCard.rarity}</p>
                <p className="effect-text"><strong>Effect:</strong> {selectedCard.effect}</p>
              </div>
              <button className="close-button" onClick={handleCloseModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        <p>Click on a card to see details • Holographic effects inspired by pokemon-cards-css</p>
      </footer>
    </div>
  );
}

export default App;
