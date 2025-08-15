import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export interface FlowerInGarden {
  type: "match_flower" | "grown_flower" | "memory_flower" | "adventure_flower";
  emoji: string;
  level: number;
  timestamp: number;
}

interface FlowerGardenState {
  flowers: FlowerInGarden[];
  
  // Actions
  addFlower: (flower: FlowerInGarden) => void;
  removeFlower: (index: number) => void;
  clearGarden: () => void;
  saveGarden: () => void;
  loadGarden: () => void;
  getFlowersByType: (type: FlowerInGarden["type"]) => FlowerInGarden[];
  getTotalFlowers: () => number;
}

const STORAGE_KEY = "flower_games_garden";

export const useFlowerGarden = create<FlowerGardenState>()(
  subscribeWithSelector((set, get) => ({
    flowers: [],

    addFlower: (flower) => {
      set((state) => ({
        flowers: [...state.flowers, flower]
      }));
      get().saveGarden();
    },

    removeFlower: (index) => {
      set((state) => ({
        flowers: state.flowers.filter((_, i) => i !== index)
      }));
      get().saveGarden();
    },

    clearGarden: () => {
      set({ flowers: [] });
      get().saveGarden();
    },

    saveGarden: () => {
      const state = get();
      const gardenData = {
        flowers: state.flowers,
        lastSaved: Date.now()
      };
      
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(gardenData));
      } catch (error) {
        console.error("Failed to save garden:", error);
      }
    },

    loadGarden: () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const gardenData = JSON.parse(saved);
          set({
            flowers: gardenData.flowers || []
          });
        }
      } catch (error) {
        console.error("Failed to load garden:", error);
      }
    },

    getFlowersByType: (type) => {
      return get().flowers.filter(flower => flower.type === type);
    },

    getTotalFlowers: () => {
      return get().flowers.length;
    }
  }))
);

// Auto-load garden on startup
useFlowerGarden.getState().loadGarden();
