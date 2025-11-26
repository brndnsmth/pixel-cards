# Pixel Cards

A retro pixel art card game featuring stunning holographic effects inspired by collectible trading cards.

<img width="1289" height="962" alt="Screenshot 2025-11-26 at 4 01 16 PM" src="https://github.com/user-attachments/assets/6c783c38-6a81-4ee1-8249-ceb0bb37d94c" />

<img width="1290" height="965" alt="Screenshot 2025-11-26 at 4 01 28 PM" src="https://github.com/user-attachments/assets/af093792-6dcc-4fe8-80ef-d18333f2eb20" />

## Features

- **Retro Pixel Art Design** - Cards styled with the "Press Start 2P" font and pixel borders
- **Holographic Effects** - Beautiful shiny/holo effects that respond to mouse movement
- **Multiple Rarities** - Common, Uncommon, Rare, Epic, and Legendary cards with unique effects
- **Card Types** - Creatures with attack/health stats and Spells with powerful effects
- **7 Color Themes** - Fire 🔥, Water 💧, Nature 🌿, Shadow 🌑, Light ✨, Arcane 💜, Storm ⚡
- **Interactive Hand** - Cards fan out naturally with hover animations
- **Draw Mechanics** - Animated card drawing from deck to hand
- **26 Unique Cards** - 12 creatures and 14 spells to discover

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/brndnsmth/pixel-cards.git
cd pixel-cards

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## How to Play

1. **Hover over cards** to see the 3D tilt effect and holographic shine
2. **Click on any card** to view detailed information in a modal
3. **Draw cards** using the deck on the left side of the screen
4. **Start a new game** to shuffle and get a fresh hand of 7 cards

## Project Structure

```
src/
├── components/
│   ├── Card.jsx + Card.css    # Card component with holo effects
│   ├── Hand.jsx + Hand.css    # Hand layout with card fan
│   └── Deck.jsx + Deck.css    # Deck with draw animations
├── data/
│   └── cards.js               # Card definitions & game helpers
├── App.jsx + App.css          # Main game layout
├── index.css                  # Global styles
└── main.jsx                   # Entry point
```

## Holographic Effects

The holographic effects are implemented using pure CSS, inspired by [simeydotme/pokemon-cards-css](https://github.com/simeydotme/pokemon-cards-css):

- **CSS Transforms** for 3D card tilting
- **Radial & Linear Gradients** for rainbow shimmer
- **CSS Variables** for dynamic mouse position tracking
- **Blend Modes** for realistic light interaction
- **Animations** for floating and pulsing effects

Each rarity tier has progressively more impressive effects:
- **Common**: Subtle white shine
- **Uncommon**: Light rainbow gradient
- **Rare**: Vibrant rainbow shimmer
- **Epic**: Intense rainbow with sparkle pattern
- **Legendary**: Full prismatic effect with pulsing glow

## Credits & Inspiration

- **Holographic Effects**: Inspired by [pokemon-cards-css](https://github.com/simeydotme/pokemon-cards-css) by [@simeydotme](https://github.com/simeydotme)
- **Project Inspiration**: [Thomas Ricouard](https://twitter.com/Dimillian) on Twitter
- **Built with**: [Claude Opus 4.5](https://www.anthropic.com/claude) by Anthropic
- **Pixel Font**: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) from Google Fonts

## License

MIT License - feel free to use this project for learning or as a starting point for your own card games!
