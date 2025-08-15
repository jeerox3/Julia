import React, { useEffect, useState } from "react";
import { useAudio } from "./lib/stores/useAudio";
import { useGame } from "./lib/stores/useGame";
import { useGameProgress } from "./lib/stores/useGameProgress";
import MainMenu from "./components/Game/MainMenu";
import FlowerMatch from "./components/Game/FlowerMatch";
import GardenGrow from "./components/Game/GardenGrow";
import MemoryGame from "./components/Game/MemoryGame";
import FlowerAdventure from "./components/Game/FlowerAdventure";
import ProgressSystem from "./components/Game/ProgressSystem";
import "@fontsource/inter";

export type GameMode = "menu" | "flower_match" | "garden_grow" | "memory" | "adventure";

function App() {
  const [currentGame, setCurrentGame] = useState<GameMode>("menu");
  const [isLoaded, setIsLoaded] = useState(false);
  const { isMuted, toggleMute } = useAudio();
  const { loadProgress } = useGameProgress();

  // Load game progress and setup audio on mount
  useEffect(() => {
    loadProgress();
    
    // Setup background music
    const bgMusic = new Audio("/sounds/background.mp3");
    bgMusic.loop = true;
    bgMusic.volume = 0.3;
    
    if (!isMuted) {
      bgMusic.play().catch(console.log);
    }

    setIsLoaded(true);

    return () => {
      bgMusic.pause();
    };
  }, [loadProgress, isMuted]);

  const handleGameSelect = (game: GameMode) => {
    setCurrentGame(game);
  };

  const handleBackToMenu = () => {
    setCurrentGame("menu");
  };

  if (!isLoaded) {
    return (
      <div className="loading-screen">
        <div className="pixel-heart">💖</div>
        <p className="pixel-text">Loading love...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Global UI Elements */}
      <div className="game-header">
        <div className="title-container">
          <h1 className="game-title">🌸 Flower Games for My Love 🌸</h1>
        </div>
        
        <div className="header-controls">
          <button 
            className="pixel-button sound-toggle"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          
          {currentGame !== "menu" && (
            <button 
              className="pixel-button back-button"
              onClick={handleBackToMenu}
            >
              ← Menu
            </button>
          )}
        </div>
      </div>

      {/* Progress System */}
      <ProgressSystem />

      {/* Game Content */}
      <div className="game-content">
        {currentGame === "menu" && (
          <MainMenu onGameSelect={handleGameSelect} />
        )}
        
        {currentGame === "flower_match" && (
          <FlowerMatch onBack={handleBackToMenu} />
        )}
        
        {currentGame === "garden_grow" && (
          <GardenGrow onBack={handleBackToMenu} />
        )}
        
        {currentGame === "memory" && (
          <MemoryGame onBack={handleBackToMenu} />
        )}
        
        {currentGame === "adventure" && (
          <FlowerAdventure onBack={handleBackToMenu} />
        )}
      </div>

      {/* Romantic Footer */}
      <div className="romantic-footer">
        <p className="love-message">Made with 💕 just for you, my beautiful flower 🌺</p>
      </div>
    </div>
  );
}

export default App;
