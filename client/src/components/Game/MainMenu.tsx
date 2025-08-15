import React, { useEffect, useState } from "react";
import { useGameProgress } from "../../lib/stores/useGameProgress";
import { useFlowerGarden } from "../../lib/stores/useFlowerGarden";
import PixelButton from "../ui/PixelButton";
import { GameMode } from "../../App";

interface MainMenuProps {
  onGameSelect: (game: GameMode) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onGameSelect }) => {
  const { totalScore, gamesCompleted, achievements } = useGameProgress();
  const { flowers } = useFlowerGarden();
  const [displayMessage, setDisplayMessage] = useState("");

  // Pre-calculate random values for animations
  const [floatingFlowers] = useState(() => 
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 2000,
      flower: ["🌸", "🌺", "🌷", "🌹", "🌻", "🌼"][Math.floor(Math.random() * 6)]
    }))
  );

  useEffect(() => {
    const messages = [
      "Welcome to our flower garden, my love! 🌸",
      "Every game is a love letter to you 💕",
      "Let's grow beautiful memories together 🌺",
      "You make my heart bloom like flowers 🌷"
    ];
    
    const randomIndex = Math.floor(Math.random() * messages.length);
    setDisplayMessage(messages[randomIndex]);
  }, []);

  const gameOptions = [
    {
      id: "flower_match" as GameMode,
      title: "Flower Match",
      description: "Match beautiful flowers in this puzzle game",
      icon: "🌸",
      unlocked: true
    },
    {
      id: "garden_grow" as GameMode,
      title: "Garden Grow",
      description: "Grow and tend to your virtual garden",
      icon: "🌱",
      unlocked: true
    },
    {
      id: "memory" as GameMode,
      title: "Memory Petals",
      description: "Remember the flower patterns",
      icon: "🌺",
      unlocked: gamesCompleted >= 1
    },
    {
      id: "adventure" as GameMode,
      title: "Flower Quest",
      description: "Collect flowers in a magical adventure",
      icon: "🌷",
      unlocked: gamesCompleted >= 2
    }
  ];

  return (
    <div className="main-menu">
      {/* Floating Background Flowers */}
      <div className="floating-flowers">
        {floatingFlowers.map((flower) => (
          <div
            key={flower.id}
            className="floating-flower"
            style={{
              left: `${flower.x}%`,
              top: `${flower.y}%`,
              animationDelay: `${flower.delay}ms`
            }}
          >
            {flower.flower}
          </div>
        ))}
      </div>

      {/* Welcome Message */}
      <div className="welcome-section">
        <div className="welcome-message">
          <p className="romantic-text">{displayMessage}</p>
        </div>
        
        {/* Progress Summary */}
        <div className="progress-summary">
          <div className="stat-item">
            <span className="stat-icon">🏆</span>
            <span className="stat-value">{totalScore}</span>
            <span className="stat-label">Love Points</span>
          </div>
          
          <div className="stat-item">
            <span className="stat-icon">🌼</span>
            <span className="stat-value">{flowers.length}</span>
            <span className="stat-label">Flowers Grown</span>
          </div>
          
          <div className="stat-item">
            <span className="stat-icon">⭐</span>
            <span className="stat-value">{achievements.length}</span>
            <span className="stat-label">Achievements</span>
          </div>
        </div>
      </div>

      {/* Game Selection */}
      <div className="game-grid">
        {gameOptions.map((game) => (
          <div key={game.id} className="game-option">
            <PixelButton
              onClick={() => game.unlocked && onGameSelect(game.id)}
              disabled={!game.unlocked}
              className={`game-button ${!game.unlocked ? 'locked' : ''}`}
            >
              <div className="game-icon">{game.icon}</div>
              <div className="game-info">
                <h3 className="game-title">{game.title}</h3>
                <p className="game-description">
                  {game.unlocked ? game.description : "🔒 Unlock by playing more games!"}
                </p>
              </div>
            </PixelButton>
          </div>
        ))}
      </div>

      {/* Garden Preview */}
      {flowers.length > 0 && (
        <div className="garden-preview">
          <h3 className="garden-title">Your Beautiful Garden 🌻</h3>
          <div className="garden-flowers">
            {flowers.slice(0, 10).map((flower, index) => (
              <span key={index} className="garden-flower">
                {flower.emoji}
              </span>
            ))}
            {flowers.length > 10 && (
              <span className="more-flowers">+{flowers.length - 10}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MainMenu;
