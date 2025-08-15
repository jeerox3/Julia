import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useGameProgress } from "../../lib/stores/useGameProgress";
import { useFlowerGarden } from "../../lib/stores/useFlowerGarden";
import { useAudio } from "../../lib/stores/useAudio";
import GameCanvas from "./GameCanvas";
import PixelButton from "../ui/PixelButton";

interface FlowerMatchProps {
  onBack: () => void;
}

interface FlowerCard {
  id: number;
  flower: string;
  matched: boolean;
  flipped: boolean;
}

const FlowerMatch: React.FC<FlowerMatchProps> = ({ onBack }) => {
  const { addScore, addAchievement } = useGameProgress();
  const { addFlower } = useFlowerGarden();
  const { playSuccess, playHit } = useAudio();
  
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing");
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [cards, setCards] = useState<FlowerCard[]>([]);
  const [matchedPairs, setMatchedPairs] = useState(0);

  // Pre-calculate flower types for different levels
  const flowerTypes = useMemo(() => [
    "🌸", "🌺", "🌷", "🌹", "🌻", "🌼", "🌵", "🌿",
    "🥀", "🏵️", "💐", "🌱", "🍀", "🌾", "🌲", "🌳"
  ], []);

  // Initialize game
  const initializeGame = useCallback(() => {
    const pairsCount = Math.min(4 + level, 8); // Increase difficulty with level
    const selectedFlowers = flowerTypes.slice(0, pairsCount);
    
    // Create pairs and shuffle
    const gameCards: FlowerCard[] = [];
    selectedFlowers.forEach((flower, index) => {
      gameCards.push(
        { id: index * 2, flower, matched: false, flipped: false },
        { id: index * 2 + 1, flower, matched: false, flipped: false }
      );
    });

    // Shuffle cards
    for (let i = gameCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [gameCards[i], gameCards[j]] = [gameCards[j], gameCards[i]];
    }

    setCards(gameCards);
    setMatchedPairs(0);
    setSelectedCards([]);
    setTimeLeft(60 + level * 10); // More time for higher levels
    setGameState("playing");
  }, [level, flowerTypes]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  // Timer
  useEffect(() => {
    if (gameState !== "playing" || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameState("lost");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  // Check for win condition
  useEffect(() => {
    const totalPairs = cards.length / 2;
    if (matchedPairs === totalPairs && totalPairs > 0) {
      setGameState("won");
      
      // Calculate score based on time left and moves
      const timeBonus = timeLeft * 10;
      const movesPenalty = moves * 5;
      const levelBonus = level * 100;
      const finalScore = Math.max(levelBonus + timeBonus - movesPenalty, 50);
      
      setScore(prev => prev + finalScore);
      addScore(finalScore);
      
      // Add flower to garden
      const wonFlower = flowerTypes[Math.floor(Math.random() * flowerTypes.length)];
      addFlower({
        type: "match_flower",
        emoji: wonFlower,
        level: level,
        timestamp: Date.now()
      });

      // Check for achievements
      if (moves <= 20) {
        addAchievement({
          id: "efficient_matcher",
          title: "Efficient Matcher",
          description: "Complete a level with 20 moves or less",
          unlockedAt: Date.now()
        });
      }

      if (timeLeft >= 30) {
        addAchievement({
          id: "speed_demon",
          title: "Speed Demon", 
          description: "Complete a level with 30+ seconds remaining",
          unlockedAt: Date.now()
        });
      }

      playSuccess();
    }
  }, [matchedPairs, cards.length, timeLeft, moves, level, addScore, addFlower, addAchievement, flowerTypes, playSuccess]);

  // Handle card click
  const handleCardClick = (cardId: number) => {
    if (gameState !== "playing") return;
    if (selectedCards.length >= 2) return;
    if (selectedCards.includes(cardId)) return;
    if (cards.find(c => c.id === cardId)?.matched) return;

    const newSelectedCards = [...selectedCards, cardId];
    setSelectedCards(newSelectedCards);

    // Flip the card
    setCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, flipped: true } : card
    ));

    if (newSelectedCards.length === 2) {
      setMoves(prev => prev + 1);
      
      const [firstId, secondId] = newSelectedCards;
      const firstCard = cards.find(c => c.id === firstId);
      const secondCard = cards.find(c => c.id === secondId);

      if (firstCard && secondCard && firstCard.flower === secondCard.flower) {
        // Match found
        setTimeout(() => {
          setCards(prev => prev.map(card => 
            card.id === firstId || card.id === secondId 
              ? { ...card, matched: true }
              : card
          ));
          setMatchedPairs(prev => prev + 1);
          setSelectedCards([]);
          playSuccess();
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards(prev => prev.map(card => 
            card.id === firstId || card.id === secondId 
              ? { ...card, flipped: false }
              : card
          ));
          setSelectedCards([]);
          playHit();
        }, 1000);
      }
    }
  };

  const nextLevel = () => {
    setLevel(prev => prev + 1);
    setMoves(0);
    initializeGame();
  };

  const restartLevel = () => {
    setMoves(0);
    initializeGame();
  };

  return (
    <div className="flower-match-game">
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
            <span className="stat-label">Moves:</span>
            <span className="stat-value">{moves}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Time:</span>
            <span className="stat-value">{timeLeft}s</span>
          </div>
        </div>
      </div>

      {/* Game Canvas */}
      <GameCanvas className="match-canvas">
        <div className="card-grid">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`card ${card.flipped || card.matched ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
              onClick={() => handleCardClick(card.id)}
            >
              <div className="card-front">
                <div className="card-pattern">🌿</div>
              </div>
              <div className="card-back">
                <div className="card-flower">{card.flower}</div>
              </div>
            </div>
          ))}
        </div>
      </GameCanvas>

      {/* Game Over Screens */}
      {gameState === "won" && (
        <div className="game-overlay">
          <div className="game-result win">
            <h2>🌸 Beautiful Match! 🌸</h2>
            <p>You completed level {level}!</p>
            <p>Score: +{score} love points</p>
            <div className="result-actions">
              <PixelButton onClick={nextLevel}>Next Level →</PixelButton>
              <PixelButton onClick={onBack} variant="secondary">Back to Menu</PixelButton>
            </div>
          </div>
        </div>
      )}

      {gameState === "lost" && (
        <div className="game-overlay">
          <div className="game-result loss">
            <h2>💔 Time's Up! 💔</h2>
            <p>Don't worry, my love, try again!</p>
            <div className="result-actions">
              <PixelButton onClick={restartLevel}>Try Again</PixelButton>
              <PixelButton onClick={onBack} variant="secondary">Back to Menu</PixelButton>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="game-instructions">
        <p>💕 Match pairs of flowers by flipping cards. Find all pairs before time runs out! 💕</p>
      </div>
    </div>
  );
};

export default FlowerMatch;
