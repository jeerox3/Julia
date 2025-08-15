import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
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
  collected: boolean;
  value: number;
}

interface Obstacle {
  x: number;
  y: number;
  type: "rock" | "thorn";
}

const FlowerAdventure: React.FC<FlowerAdventureProps> = ({ onBack }) => {
  const { addScore, addAchievement } = useGameProgress();
  const { addFlower } = useFlowerGarden();
  const { playSuccess, playHit } = useAudio();

  const canvasRef = useRef<HTMLDivElement>(null);
  const [player, setPlayer] = useState<Player>({ x: 50, y: 90, direction: "up" });
  const [flowers, setFlowers] = useState<CollectibleFlower[]>([]);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing");
  const [flowersCollected, setFlowersCollected] = useState(0);
  const [totalFlowers, setTotalFlowers] = useState(0);
  const [keysPressed, setKeysPressed] = useState<Set<string>>(new Set());

  // Pre-calculate flower types and their values
  const flowerTypes = useMemo(() => [
    { emoji: "🌸", value: 10, weight: 0.3 },
    { emoji: "🌺", value: 15, weight: 0.25 },
    { emoji: "🌷", value: 20, weight: 0.2 },
    { emoji: "🌹", value: 30, weight: 0.15 },
    { emoji: "🌻", value: 25, weight: 0.1 }
  ], []);

  // Generate level layout
  const generateLevel = useCallback(() => {
    const newFlowers: CollectibleFlower[] = [];
    const newObstacles: Obstacle[] = [];
    
    const flowerCount = 8 + level * 2;
    const obstacleCount = Math.floor(level * 1.5);

    // Generate flowers
    for (let i = 0; i < flowerCount; i++) {
      let x, y;
      let attempts = 0;
      do {
        x = Math.random() * 90 + 5;
        y = Math.random() * 80 + 5;
        attempts++;
      } while (
        attempts < 50 && 
        (Math.abs(x - 50) < 10 && Math.abs(y - 90) < 10) // Don't spawn near player start
      );

      // Select flower type based on weights
      const rand = Math.random();
      let cumulativeWeight = 0;
      let selectedFlower = flowerTypes[0];
      
      for (const flower of flowerTypes) {
        cumulativeWeight += flower.weight;
        if (rand <= cumulativeWeight) {
          selectedFlower = flower;
          break;
        }
      }

      newFlowers.push({
        id: i,
        x,
        y,
        type: selectedFlower.emoji,
        collected: false,
        value: selectedFlower.value
      });
    }

    // Generate obstacles
    for (let i = 0; i < obstacleCount; i++) {
      let x, y;
      let attempts = 0;
      do {
        x = Math.random() * 90 + 5;
        y = Math.random() * 80 + 5;
        attempts++;
      } while (
        attempts < 50 && 
        (Math.abs(x - 50) < 15 && Math.abs(y - 90) < 15) && // Don't spawn near player
        newFlowers.some(f => Math.abs(f.x - x) < 8 && Math.abs(f.y - y) < 8) // Don't overlap flowers
      );

      newObstacles.push({
        x,
        y,
        type: Math.random() < 0.7 ? "rock" : "thorn"
      });
    }

    setFlowers(newFlowers);
    setObstacles(newObstacles);
    setPlayer({ x: 50, y: 90, direction: "up" });
    setFlowersCollected(0);
    setTotalFlowers(flowerCount);
    setTimeLeft(60 + level * 10);
    setGameState("playing");
  }, [level, flowerTypes]);

  // Initialize level
  useEffect(() => {
    generateLevel();
  }, [generateLevel]);

  // Timer
  useEffect(() => {
    if (gameState !== "playing") return;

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
  }, [gameState]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      event.preventDefault();
      setKeysPressed(prev => new Set([...prev, event.code]));
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      event.preventDefault();
      setKeysPressed(prev => {
        const newSet = new Set(prev);
        newSet.delete(event.code);
        return newSet;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Player movement
  useEffect(() => {
    if (gameState !== "playing") return;

    const movePlayer = () => {
      setPlayer(prev => {
        let newX = prev.x;
        let newY = prev.y;
        let newDirection = prev.direction;

        const moveSpeed = 2;

        if (keysPressed.has("KeyW") || keysPressed.has("ArrowUp")) {
          newY = Math.max(0, prev.y - moveSpeed);
          newDirection = "up";
        }
        if (keysPressed.has("KeyS") || keysPressed.has("ArrowDown")) {
          newY = Math.min(95, prev.y + moveSpeed);
          newDirection = "down";
        }
        if (keysPressed.has("KeyA") || keysPressed.has("ArrowLeft")) {
          newX = Math.max(0, prev.x - moveSpeed);
          newDirection = "left";
        }
        if (keysPressed.has("KeyD") || keysPressed.has("ArrowRight")) {
          newX = Math.min(95, prev.x + moveSpeed);
          newDirection = "right";
        }

        // Check obstacle collision
        const collision = obstacles.some(obstacle => 
          Math.abs(obstacle.x - newX) < 4 && Math.abs(obstacle.y - newY) < 4
        );

        if (collision) {
          if (obstacles.some(o => o.type === "thorn" && Math.abs(o.x - newX) < 4 && Math.abs(o.y - newY) < 4)) {
            playHit();
          }
          return { ...prev, direction: newDirection }; // Don't move but update direction
        }

        return { x: newX, y: newY, direction: newDirection };
      });
    };

    const movementInterval = setInterval(movePlayer, 16); // 60 FPS

    return () => clearInterval(movementInterval);
  }, [gameState, keysPressed, obstacles, playHit]);

  // Collision detection for flowers
  useEffect(() => {
    if (gameState !== "playing") return;

    flowers.forEach(flower => {
      if (!flower.collected && 
          Math.abs(flower.x - player.x) < 5 && 
          Math.abs(flower.y - player.y) < 5) {
        
        // Collect flower
        setFlowers(prev => prev.map(f => 
          f.id === flower.id ? { ...f, collected: true } : f
        ));
        
        setScore(prev => prev + flower.value);
        addScore(flower.value);
        setFlowersCollected(prev => prev + 1);
        
        // Add to garden
        addFlower({
          type: "adventure_flower",
          emoji: flower.type,
          level: level,
          timestamp: Date.now()
        });

        playSuccess();
      }
    });
  }, [player, flowers, gameState, addScore, addFlower, level, playSuccess]);

  // Check win condition
  useEffect(() => {
    if (gameState === "playing" && flowersCollected >= totalFlowers) {
      setGameState("won");
      
      // Bonus for completing level
      const timeBonus = timeLeft * 5;
      const levelBonus = level * 100;
      const totalBonus = timeBonus + levelBonus;
      
      setScore(prev => prev + totalBonus);
      addScore(totalBonus);

      // Achievement check
      if (timeLeft >= 30) {
        addAchievement({
          id: "speed_collector",
          title: "Speed Collector",
          description: "Complete adventure level with 30+ seconds remaining",
          unlockedAt: Date.now()
        });
      }

      if (level >= 3) {
        addAchievement({
          id: "flower_explorer",
          title: "Flower Explorer", 
          description: "Complete 3 adventure levels",
          unlockedAt: Date.now()
        });
      }
    }
  }, [gameState, flowersCollected, totalFlowers, timeLeft, level, addScore, addAchievement]);

  const nextLevel = () => {
    setLevel(prev => prev + 1);
    generateLevel();
  };

  const restartLevel = () => {
    generateLevel();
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
            <span className="stat-label">Flowers:</span>
            <span className="stat-value">{flowersCollected}/{totalFlowers}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Time:</span>
            <span className="stat-value">{timeLeft}s</span>
          </div>
        </div>
      </div>

      {/* Game Canvas */}
      <GameCanvas ref={canvasRef} className="adventure-canvas">
        <div className="adventure-field">
          {/* Player */}
          <div
            className="player"
            style={{
              left: `${player.x}%`,
              top: `${player.y}%`,
              transform: `scaleX(${player.direction === "left" ? -1 : 1})`
            }}
          >
            {getPlayerSprite()}
          </div>

          {/* Flowers */}
          {flowers.map(flower => (
            !flower.collected && (
              <div
                key={flower.id}
                className="collectible-flower"
                style={{
                  left: `${flower.x}%`,
                  top: `${flower.y}%`
                }}
              >
                <span className="flower-emoji">{flower.type}</span>
                <span className="flower-value">+{flower.value}</span>
              </div>
            )
          ))}

          {/* Obstacles */}
          {obstacles.map((obstacle, index) => (
            <div
              key={index}
              className={`obstacle ${obstacle.type}`}
              style={{
                left: `${obstacle.x}%`,
                top: `${obstacle.y}%`
              }}
            >
              {obstacle.type === "rock" ? "🗿" : "🌵"}
            </div>
          ))}
        </div>
      </GameCanvas>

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
            <p>You collected {flowersCollected}/{totalFlowers} flowers</p>
            <p>Score: {score} love points</p>
            <div className="result-actions">
              <PixelButton onClick={restartLevel}>Try Again</PixelButton>
              <PixelButton onClick={onBack} variant="secondary">Back to Menu</PixelButton>
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="game-controls">
        <p>Use WASD or Arrow Keys to move your fairy and collect flowers! 🧚‍♀️</p>
        <p>Avoid obstacles: 🗿 rocks block your path, 🌵 thorns hurt!</p>
      </div>

      {/* Instructions */}
      <div className="game-instructions">
        <p>💕 Guide the flower fairy to collect all the magical flowers! 💕</p>
      </div>
    </div>
  );
};

export default FlowerAdventure;
