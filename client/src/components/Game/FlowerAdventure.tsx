import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useGameProgress } from "../../lib/stores/useGameProgress";
import { useFlowerGarden } from "../../lib/stores/useFlowerGarden";
import { useAudio } from "../../lib/stores/useAudio";
import GameCanvas from "./GameCanvas";
import PixelButton from "../ui/PixelButton";

interface FlowerAdventureProps {
  onBack: () => void;
}

interface Player {
  x: number;
  y: number;
  direction: "up" | "down" | "left" | "right";
}

interface CollectibleFlower {
  id: number;
  x: number;
  y: number;
  type: string;
  value: number;
  collected: boolean;
}

interface Obstacle {
  x: number;
  y: number;
  type: string;
}

const FlowerAdventure: React.FC<FlowerAdventureProps> = ({ onBack }) => {
  const { addScore, addAchievement } = useGameProgress();
  const { addFlower } = useFlowerGarden();
  const { playSuccess, playHit } = useAudio();

  const [player, setPlayer] = useState<Player>({ x: 50, y: 50, direction: "right" });
  const [flowers, setFlowers] = useState<CollectibleFlower[]>([]);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing");
  const [keysPressed, setKeysPressed] = useState<Set<string>>(new Set());

  // Pre-calculate game elements
  const flowerTypes = useMemo(() => [
    { emoji: "🌸", value: 10 },
    { emoji: "🌺", value: 15 },
    { emoji: "🌷", value: 20 },
    { emoji: "🌹", value: 25 },
    { emoji: "🌻", value: 30 },
    { emoji: "🌼", value: 12 }
  ], []);

  const obstacleTypes = useMemo(() => ["🌳", "🌲", "🪨", "🌿"], []);

  // Initialize level
  const initializeLevel = useCallback(() => {
    const newFlowers: CollectibleFlower[] = [];
    const newObstacles: Obstacle[] = [];
    
    // Generate flowers
    const flowerCount = Math.min(5 + level * 2, 15);
    for (let i = 0; i < flowerCount; i++) {
      const flowerType = flowerTypes[Math.floor(Math.random() * flowerTypes.length)];
      newFlowers.push({
        id: i,
        x: Math.random() * 80 + 10, // Keep within bounds
        y: Math.random() * 80 + 10,
        type: flowerType.emoji,
        value: flowerType.value,
        collected: false
      });
    }

    // Generate obstacles
    const obstacleCount = Math.min(3 + level, 8);
    for (let i = 0; i < obstacleCount; i++) {
      const obstacleType = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
      newObstacles.push({
        x: Math.random() * 80 + 10,
        y: Math.random() * 80 + 10,
        type: obstacleType
      });
    }

    setFlowers(newFlowers);
    setObstacles(newObstacles);
    setPlayer({ x: 10, y: 10, direction: "right" });
    setTimeLeft(60 + level * 10);
    setGameState("playing");
  }, [level, flowerTypes, obstacleTypes]);

  // Initialize game
  useEffect(() => {
    initializeLevel();
  }, [initializeLevel]);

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

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      setKeysPressed(prev => new Set([...prev, event.key.toLowerCase()]));
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      setKeysPressed(prev => {
        const newSet = new Set(prev);
        newSet.delete(event.key.toLowerCase());
        return newSet;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Player movement
  useEffect(() => {
    if (gameState !== "playing") return;

    const movePlayer = () => {
      setPlayer(prev => {
        let newX: number = prev.x;
        let newY: number = prev.y;
        let newDirection = prev.direction;

        const moveSpeed = 2;

        // Check movement keys
        if (keysPressed.has('arrowup') || keysPressed.has('w')) {
          newY = Math.max(5, prev.y - moveSpeed);
          newDirection = "up";
        }
        if (keysPressed.has('arrowdown') || keysPressed.has('s')) {
          newY = Math.min(95, prev.y + moveSpeed);
          newDirection = "down";
        }
        if (keysPressed.has('arrowleft') || keysPressed.has('a')) {
          newX = Math.max(5, prev.x - moveSpeed);
          newDirection = "left";
        }
        if (keysPressed.has('arrowright') || keysPressed.has('d')) {
          newX = Math.min(95, prev.x + moveSpeed);
          newDirection = "right";
        }

        // Check collision with obstacles
        const hasCollision = obstacles.some(obstacle => {
          const distance = Math.sqrt(
            Math.pow(newX - obstacle.x, 2) + Math.pow(newY - obstacle.y, 2)
          );
          return distance < 8;
        });

        if (hasCollision) {
          return { ...prev, direction: newDirection };
        }

        return { x: newX, y: newY, direction: newDirection };
      });
    };

    const movementInterval = setInterval(movePlayer, 50);
    return () => clearInterval(movementInterval);
  }, [keysPressed, obstacles, gameState]);

  // Flower collection
  useEffect(() => {
    if (gameState !== "playing") return;

    const collectFlowers = () => {
      setFlowers(prev => prev.map(flower => {
        if (flower.collected) return flower;

        const distance = Math.sqrt(
          Math.pow(player.x - flower.x, 2) + Math.pow(player.y - flower.y, 2)
        );

        if (distance < 6) {
          // Collect flower
          setScore(current => current + flower.value);
          addScore(flower.value);
          
          addFlower({
            type: "adventure_flower",
            emoji: flower.type,
            level: level,
            timestamp: Date.now()
          });

          playSuccess();
          return { ...flower, collected: true };
        }

        return flower;
      }));
    };

    const collectionInterval = setInterval(collectFlowers, 100);
    return () => clearInterval(collectionInterval);
  }, [player, addScore, addFlower, playSuccess, level, gameState]);

  // Check win condition
  useEffect(() => {
    const activeFlowers = flowers.filter(f => !f.collected);
    if (activeFlowers.length === 0 && flowers.length > 0 && gameState === "playing") {
      setGameState("won");
      
      // Level completion bonus
      const timeBonus = timeLeft * 5;
      const levelBonus = level * 100;
      const finalScore = timeBonus + levelBonus;
      
      setScore(prev => prev + finalScore);
      addScore(finalScore);

      // Check achievements
      if (timeLeft >= 30) {
        addAchievement({
          id: "speed_collector",
          title: "Speed Collector",
          description: "Complete a level with 30+ seconds remaining",
          unlockedAt: Date.now()
        });
      }

      if (level >= 3) {
        addAchievement({
          id: "adventure_master",
          title: "Adventure Master",
          description: "Complete 3 levels of flower adventure",
          unlockedAt: Date.now()
        });
      }

      playSuccess();
    }
  }, [flowers, gameState, timeLeft, level, addScore, addAchievement, playSuccess]);

  const nextLevel = () => {
    setLevel(prev => prev + 1);
    initializeLevel();
  };

  const restartLevel = () => {
    initializeLevel();
  };

  const getPlayerSprite = () => {
    const sprites = {
      up: "🧚‍♀️",
      down: "🧚‍♀️", 
      left: "🧚‍♀️",
      right: "🧚‍♀️"
    };
    return sprites[player.direction];
  };

  return (
    <div className="flower-adventure-game">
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
            <span className="stat-label">Time:</span>
            <span className="stat-value">{timeLeft}s</span>
          </div>
          <div className="stat">
            <span className="stat-label">Flowers:</span>
            <span className="stat-value">{flowers.filter(f => !f.collected).length}/{flowers.length}</span>
          </div>
        </div>
      </div>

      {/* Adventure Canvas */}
      <GameCanvas className="adventure-canvas">
        <div className="adventure-world">
          {/* Background */}
          <div className="world-background">🌱</div>

          {/* Obstacles */}
          {obstacles.map((obstacle, index) => (
            <div
              key={index}
              className="obstacle"
              style={{
                left: `${obstacle.x}%`,
                top: `${obstacle.y}%`
              }}
            >
              {obstacle.type}
            </div>
          ))}

          {/* Collectible Flowers */}
          {flowers.map((flower) => (
            !flower.collected && (
              <div
                key={flower.id}
                className="collectible-flower"
                style={{
                  left: `${flower.x}%`,
                  top: `${flower.y}%`
                }}
              >
                <div className="flower-emoji">{flower.type}</div>
                <div className="flower-value">+{flower.value}</div>
              </div>
            )
          ))}

          {/* Player */}
          <div
            className="player"
            style={{
              left: `${player.x}%`,
              top: `${player.y}%`,
              transform: player.direction === "left" ? "scaleX(-1)" : "scaleX(1)"
            }}
          >
            {getPlayerSprite()}
          </div>
        </div>
      </GameCanvas>

      {/* Controls */}
      <div className="adventure-controls">
        <div className="controls-info">
          <p>Use WASD or Arrow Keys to move your fairy around! 🧚‍♀️</p>
        </div>
      </div>

      {/* Game Over Screens */}
      {gameState === "won" && (
        <div className="game-overlay">
          <div className="game-result win">
            <h2>🌸 Level Complete! 🌸</h2>
            <p>You collected all the flowers!</p>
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
            <p>Don't worry, my love! Try collecting faster next time</p>
            <div className="result-actions">
              <PixelButton onClick={restartLevel}>Try Again</PixelButton>
              <PixelButton onClick={onBack} variant="secondary">Back to Menu</PixelButton>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="game-instructions">
        <p>💕 Guide your fairy to collect all flowers while avoiding obstacles! 💕</p>
      </div>
    </div>
  );
};

export default FlowerAdventure;