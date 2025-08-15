import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useGameProgress } from "../../lib/stores/useGameProgress";
import { useFlowerGarden } from "../../lib/stores/useFlowerGarden";
import { useAudio } from "../../lib/stores/useAudio";
import GameCanvas from "./GameCanvas";
import PixelButton from "../ui/PixelButton";

interface GardenGrowProps {
  onBack: () => void;
}

interface PlantedFlower {
  id: number;
  x: number;
  y: number;
  type: string;
  stage: number; // 0: seed, 1: sprout, 2: bud, 3: bloom
  plantedAt: number;
  lastWatered: number;
  happiness: number; // 0-100
}

const GardenGrow: React.FC<GardenGrowProps> = ({ onBack }) => {
  const { addScore, addAchievement } = useGameProgress();
  const { addFlower } = useFlowerGarden();
  const { playSuccess } = useAudio();

  const [plantedFlowers, setPlantedFlowers] = useState<PlantedFlower[]>([]);
  const [selectedSeed, setSelectedSeed] = useState<string>("🌱");
  const [waterLevel, setWaterLevel] = useState(100);
  const [fertilizer, setFertilizer] = useState(5);
  const [score, setScore] = useState(0);
  const [clickedPosition, setClickedPosition] = useState<{x: number, y: number} | null>(null);

  // Pre-calculate available seeds
  const availableSeeds = useMemo(() => [
    { emoji: "🌱", name: "Basic Sprout", cost: 0 },
    { emoji: "🌸", name: "Cherry Blossom", cost: 10 },
    { emoji: "🌺", name: "Hibiscus", cost: 15 },
    { emoji: "🌷", name: "Tulip", cost: 20 },
    { emoji: "🌹", name: "Rose", cost: 25 },
    { emoji: "🌻", name: "Sunflower", cost: 30 },
    { emoji: "🌼", name: "Daisy", cost: 10 }
  ], []);

  // Growth stages for each flower type
  const growthStages = useMemo(() => ({
    "🌱": ["🌱", "🌿", "🍃", "🌾"],
    "🌸": ["🌱", "🌿", "🌾", "🌸"],
    "🌺": ["🌱", "🌿", "🌾", "🌺"],
    "🌷": ["🌱", "🌿", "🌾", "🌷"],
    "🌹": ["🌱", "🌿", "🌾", "🌹"],
    "🌻": ["🌱", "🌿", "🌾", "🌻"],
    "🌼": ["🌱", "🌿", "🌾", "🌼"]
  }), []);

  // Plant growth timer
  useEffect(() => {
    const growthTimer = setInterval(() => {
      setPlantedFlowers(prev => prev.map(flower => {
        const timeSincePlanted = Date.now() - flower.plantedAt;
        const timeSinceWatered = Date.now() - flower.lastWatered;
        const baseGrowthTime = 10000; // 10 seconds per stage
        const waterBonus = timeSinceWatered < 30000 ? 0.5 : 1; // Faster growth if recently watered
        const adjustedGrowthTime = baseGrowthTime * waterBonus;

        let newStage = flower.stage;
        let newHappiness = flower.happiness;

        // Growth progression
        if (flower.stage < 3 && timeSincePlanted > adjustedGrowthTime * (flower.stage + 1)) {
          newStage = flower.stage + 1;
          
          // Add score for growth
          if (newStage === 3) { // Fully bloomed
            const flowerScore = 50;
            setScore(prev => prev + flowerScore);
            addScore(flowerScore);
            playSuccess();

            // Add to permanent garden
            addFlower({
              type: "grown_flower",
              emoji: flower.type,
              level: 1,
              timestamp: Date.now()
            });
          }
        }

        // Happiness decreases over time without water
        if (timeSinceWatered > 60000) { // 1 minute without water
          newHappiness = Math.max(0, flower.happiness - 1);
        }

        return {
          ...flower,
          stage: newStage,
          happiness: newHappiness
        };
      }));
    }, 1000);

    return () => clearInterval(growthTimer);
  }, [addScore, addFlower, playSuccess]);

  // Water regeneration
  useEffect(() => {
    const waterTimer = setInterval(() => {
      setWaterLevel(prev => Math.min(100, prev + 2));
    }, 2000);

    return () => clearInterval(waterTimer);
  }, []);

  // Handle garden click to plant
  const handleGardenClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    
    setClickedPosition({ x, y });

    // Check if clicking on existing flower
    const clickedFlower = plantedFlowers.find(flower => 
      Math.abs(flower.x - x) < 5 && Math.abs(flower.y - y) < 5
    );

    if (clickedFlower) {
      waterFlower(clickedFlower.id);
    } else if (waterLevel >= 10) {
      plantSeed(x, y);
    }
  }, [plantedFlowers, waterLevel, selectedSeed]);

  const plantSeed = (x: number, y: number) => {
    if (waterLevel < 10) return;

    const seedCost = availableSeeds.find(s => s.emoji === selectedSeed)?.cost || 0;
    if (score < seedCost) return;

    const newFlower: PlantedFlower = {
      id: Date.now(),
      x,
      y,
      type: selectedSeed,
      stage: 0,
      plantedAt: Date.now(),
      lastWatered: Date.now(),
      happiness: 100
    };

    setPlantedFlowers(prev => [...prev, newFlower]);
    setWaterLevel(prev => prev - 10);
    setScore(prev => prev - seedCost);
  };

  const waterFlower = (flowerId: number) => {
    if (waterLevel < 5) return;

    setPlantedFlowers(prev => prev.map(flower => 
      flower.id === flowerId 
        ? { ...flower, lastWatered: Date.now(), happiness: Math.min(100, flower.happiness + 20) }
        : flower
    ));
    setWaterLevel(prev => prev - 5);
    playSuccess();
  };

  const useFertilizer = () => {
    if (fertilizer <= 0) return;

    setPlantedFlowers(prev => prev.map(flower => ({
      ...flower,
      plantedAt: flower.plantedAt - 5000, // Speed up growth
      happiness: Math.min(100, flower.happiness + 30)
    })));
    setFertilizer(prev => prev - 1);
    playSuccess();
  };

  const harvestFlowers = () => {
    const bloomedFlowers = plantedFlowers.filter(f => f.stage === 3);
    if (bloomedFlowers.length === 0) return;

    const harvestScore = bloomedFlowers.length * 25;
    setScore(prev => prev + harvestScore);
    addScore(harvestScore);

    // Remove harvested flowers
    setPlantedFlowers(prev => prev.filter(f => f.stage < 3));

    // Add fertilizer as reward
    setFertilizer(prev => prev + Math.floor(bloomedFlowers.length / 2));

    playSuccess();

    // Check achievement
    if (bloomedFlowers.length >= 5) {
      addAchievement({
        id: "master_gardener",
        title: "Master Gardener",
        description: "Harvest 5 flowers at once",
        unlockedAt: Date.now()
      });
    }
  };

  const getCurrentStageEmoji = (flower: PlantedFlower) => {
    const stages = growthStages[flower.type as keyof typeof growthStages] || growthStages["🌱"];
    return stages[flower.stage] || stages[0];
  };

  return (
    <div className="garden-grow-game">
      {/* Game Header */}
      <div className="game-header">
        <div className="game-stats">
          <div className="stat">
            <span className="stat-label">💰 Score:</span>
            <span className="stat-value">{score}</span>
          </div>
          <div className="stat">
            <span className="stat-label">💧 Water:</span>
            <span className="stat-value">{waterLevel}%</span>
          </div>
          <div className="stat">
            <span className="stat-label">🧪 Fertilizer:</span>
            <span className="stat-value">{fertilizer}</span>
          </div>
          <div className="stat">
            <span className="stat-label">🌸 Planted:</span>
            <span className="stat-value">{plantedFlowers.length}</span>
          </div>
        </div>
      </div>

      {/* Seed Selection */}
      <div className="seed-selection">
        <h3>Select Seeds:</h3>
        <div className="seed-options">
          {availableSeeds.map(seed => (
            <button
              key={seed.emoji}
              className={`seed-button ${selectedSeed === seed.emoji ? 'selected' : ''} ${score < seed.cost ? 'disabled' : ''}`}
              onClick={() => setSelectedSeed(seed.emoji)}
              disabled={score < seed.cost}
              title={`${seed.name} (${seed.cost} points)`}
            >
              <span className="seed-emoji">{seed.emoji}</span>
              <span className="seed-cost">{seed.cost}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Garden Canvas */}
      <GameCanvas className="garden-canvas" onClick={handleGardenClick}>
        <div className="garden-soil">
          {plantedFlowers.map(flower => (
            <div
              key={flower.id}
              className="planted-flower"
              style={{
                left: `${flower.x}%`,
                top: `${flower.y}%`,
                filter: flower.happiness < 30 ? 'grayscale(50%)' : 'none'
              }}
              title={`Stage: ${flower.stage + 1}/4, Happiness: ${flower.happiness}%`}
            >
              <div className="flower-emoji">{getCurrentStageEmoji(flower)}</div>
              {flower.happiness < 50 && (
                <div className="thirsty-indicator">💧</div>
              )}
            </div>
          ))}
          
          {clickedPosition && (
            <div
              className="plant-indicator"
              style={{
                left: `${clickedPosition.x}%`,
                top: `${clickedPosition.y}%`
              }}
            >
              ✨
            </div>
          )}
        </div>
      </GameCanvas>

      {/* Garden Controls */}
      <div className="garden-controls">
        <PixelButton 
          onClick={useFertilizer}
          disabled={fertilizer <= 0}
          title="Speed up all plant growth"
        >
          🧪 Use Fertilizer ({fertilizer})
        </PixelButton>
        
        <PixelButton 
          onClick={harvestFlowers}
          disabled={plantedFlowers.filter(f => f.stage === 3).length === 0}
          title="Harvest all fully grown flowers"
        >
          🌺 Harvest ({plantedFlowers.filter(f => f.stage === 3).length})
        </PixelButton>
        
        <PixelButton onClick={onBack} variant="secondary">
          Back to Menu
        </PixelButton>
      </div>

      {/* Instructions */}
      <div className="game-instructions">
        <p>💕 Click empty soil to plant seeds, click flowers to water them. Watch your garden bloom with love! 💕</p>
      </div>
    </div>
  );
};

export default GardenGrow;
