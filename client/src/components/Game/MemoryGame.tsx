import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useGameProgress } from "../../lib/stores/useGameProgress";
import { useFlowerGarden } from "../../lib/stores/useFlowerGarden";
import { useAudio } from "../../lib/stores/useAudio";
import GameCanvas from "./GameCanvas";
import PixelButton from "../ui/PixelButton";

interface MemoryGameProps {
  onBack: () => void;
}

const MemoryGame: React.FC<MemoryGameProps> = ({ onBack }) => {
  const { addScore, addAchievement } = useGameProgress();
  const { addFlower } = useFlowerGarden();
  const { playSuccess, playHit } = useAudio();

  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<"showing" | "input" | "correct" | "wrong" | "won" | "lost">("showing");
  const [sequence, setSequence] = useState<string[]>([]);
  const [playerInput, setPlayerInput] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [showingIndex, setShowingIndex] = useState(-1);
  const [lives, setLives] = useState(3);

  // Pre-calculate flower patterns for memory
  const flowerPatterns = useMemo(() => [
    "🌸", "🌺", "🌷", "🌹", "🌻", "🌼", "🌵", "🌿"
  ], []);

  // Generate new sequence for level
  const generateSequence = useCallback(() => {
    const sequenceLength = Math.min(3 + level, 8);
    const newSequence: string[] = [];
    
    for (let i = 0; i < sequenceLength; i++) {
      const randomFlower = flowerPatterns[Math.floor(Math.random() * flowerPatterns.length)];
      newSequence.push(randomFlower);
    }
    
    setSequence(newSequence);
    setPlayerInput([]);
    setCurrentStep(0);
    setGameState("showing");
    setShowingIndex(-1);
  }, [level, flowerPatterns]);

  // Initialize game
  useEffect(() => {
    generateSequence();
  }, [generateSequence]);

  // Show sequence animation
  useEffect(() => {
    if (gameState !== "showing") return;

    let timeoutId: NodeJS.Timeout;
    
    if (showingIndex < sequence.length - 1) {
      timeoutId = setTimeout(() => {
        setShowingIndex(prev => prev + 1);
      }, 800);
    } else if (showingIndex >= sequence.length - 1) {
      timeoutId = setTimeout(() => {
        setGameState("input");
        setShowingIndex(-1);
      }, 1000);
    }

    return () => clearTimeout(timeoutId);
  }, [gameState, showingIndex, sequence.length]);

  // Handle pattern click
  const handlePatternClick = (flower: string) => {
    if (gameState !== "input") return;

    const newInput = [...playerInput, flower];
    setPlayerInput(newInput);

    // Check if current input is correct
    if (flower === sequence[currentStep]) {
      setCurrentStep(prev => prev + 1);
      
      // Check if sequence is complete
      if (currentStep + 1 >= sequence.length) {
        setGameState("correct");
        
        // Calculate score
        const levelScore = level * 50 + (sequence.length * 10);
        setScore(prev => prev + levelScore);
        addScore(levelScore);
        
        // Add flower to garden
        const rewardFlower = sequence[Math.floor(Math.random() * sequence.length)];
        addFlower({
          type: "memory_flower",
          emoji: rewardFlower,
          level: level,
          timestamp: Date.now()
        });

        playSuccess();

        // Check for level completion
        setTimeout(() => {
          if (level >= 5) {
            setGameState("won");
            addAchievement({
              id: "memory_master",
              title: "Memory Master",
              description: "Complete 5 levels of memory game",
              unlockedAt: Date.now()
            });
          } else {
            setLevel(prev => prev + 1);
            setTimeout(() => generateSequence(), 2000);
          }
        }, 1500);
      }
    } else {
      // Wrong input
      setGameState("wrong");
      setLives(prev => prev - 1);
      playHit();

      setTimeout(() => {
        if (lives <= 1) {
          setGameState("lost");
        } else {
          generateSequence(); // Restart level
        }
      }, 1500);
    }
  };

  const restartGame = () => {
    setLevel(1);
    setScore(0);
    setLives(3);
    generateSequence();
  };

  const nextLevel = () => {
    setLevel(prev => prev + 1);
    generateSequence();
  };

  return (
    <div className="memory-game">
      {/* Game Header */}
      <div className="game-header">
        <div className="game-stats">
          <div className="stat">
            <span className="stat-label">Level:</span>
            <span className="stat-value">{level}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Score:</span>
            <span className="stat-value">{score}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Lives:</span>
            <span className="stat-value">{"💖".repeat(lives)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Step:</span>
            <span className="stat-value">{currentStep + 1}/{sequence.length}</span>
          </div>
        </div>
      </div>

      {/* Game Status */}
      <div className="game-status">
        {gameState === "showing" && (
          <p className="status-text">💕 Watch the flower pattern carefully! 💕</p>
        )}
        {gameState === "input" && (
          <p className="status-text">🌸 Click the flowers in the same order! 🌸</p>
        )}
        {gameState === "correct" && (
          <p className="status-text celebration">🌺 Perfect! Beautiful memory! 🌺</p>
        )}
        {gameState === "wrong" && (
          <p className="status-text error">💔 Oops! Try to remember the pattern 💔</p>
        )}
      </div>

      {/* Memory Pattern Display */}
      <GameCanvas className="memory-canvas">
        <div className="sequence-display">
          <h3>Remember this pattern:</h3>
          <div className="flower-sequence">
            {sequence.map((flower, index) => (
              <div
                key={index}
                className={`sequence-flower ${
                  gameState === "showing" && index === showingIndex ? "highlighted" : ""
                } ${
                  gameState === "input" && index < currentStep ? "completed" : ""
                }`}
              >
                {flower}
              </div>
            ))}
          </div>
        </div>

        {/* Player Input Area */}
        {gameState === "input" && (
          <div className="input-area">
            <h3>Your turn:</h3>
            <div className="player-input">
              {playerInput.map((flower, index) => (
                <div key={index} className="input-flower">
                  {flower}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Flower Pattern Buttons */}
        {gameState === "input" && (
          <div className="pattern-grid">
            {flowerPatterns.map((flower) => (
              <button
                key={flower}
                className="pattern-button"
                onClick={() => handlePatternClick(flower)}
              >
                <span className="pattern-emoji">{flower}</span>
              </button>
            ))}
          </div>
        )}
      </GameCanvas>

      {/* Game Over Screens */}
      {gameState === "won" && (
        <div className="game-overlay">
          <div className="game-result win">
            <h2>🌸 Amazing Memory! 🌸</h2>
            <p>You completed all 5 levels!</p>
            <p>Final Score: {score} love points</p>
            <div className="result-actions">
              <PixelButton onClick={restartGame}>Play Again</PixelButton>
              <PixelButton onClick={onBack} variant="secondary">Back to Menu</PixelButton>
            </div>
          </div>
        </div>
      )}

      {gameState === "lost" && (
        <div className="game-overlay">
          <div className="game-result loss">
            <h2>💔 Game Over 💔</h2>
            <p>Don't worry, my love! Your memory will improve</p>
            <p>Score: {score} love points</p>
            <div className="result-actions">
              <PixelButton onClick={restartGame}>Try Again</PixelButton>
              <PixelButton onClick={onBack} variant="secondary">Back to Menu</PixelButton>
            </div>
          </div>
        </div>
      )}

      {/* Level Transition */}
      {gameState === "correct" && level < 5 && (
        <div className="level-transition">
          <h3>Level {level} Complete! 🌺</h3>
          <p>Get ready for Level {level + 1}...</p>
        </div>
      )}

      {/* Instructions */}
      <div className="game-instructions">
        <p>💕 Watch the flower sequence, then repeat it by clicking the flowers in order! 💕</p>
      </div>
    </div>
  );
};

export default MemoryGame;
