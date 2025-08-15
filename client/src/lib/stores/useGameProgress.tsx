import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedAt: number;
}

interface GameProgressState {
  totalScore: number;
  gamesCompleted: number;
  achievements: Achievement[];
  
  // Actions
  addScore: (points: number) => void;
  incrementGamesCompleted: () => void;
  addAchievement: (achievement: Achievement) => void;
  saveProgress: () => void;
  loadProgress: () => void;
  resetProgress: () => void;
}

const STORAGE_KEY = "flower_games_progress";

export const useGameProgress = create<GameProgressState>()(
  subscribeWithSelector((set, get) => ({
    totalScore: 0,
    gamesCompleted: 0,
    achievements: [],

    addScore: (points) => {
      set((state) => ({ totalScore: state.totalScore + points }));
      get().saveProgress();
    },

    incrementGamesCompleted: () => {
      set((state) => ({ gamesCompleted: state.gamesCompleted + 1 }));
      get().saveProgress();
    },

    addAchievement: (achievement) => {
      set((state) => {
        // Check if achievement already exists
        if (state.achievements.some(a => a.id === achievement.id)) {
          return state;
        }
        return {
          achievements: [...state.achievements, achievement]
        };
      });
      get().saveProgress();
    },

    saveProgress: () => {
      const state = get();
      const progressData = {
        totalScore: state.totalScore,
        gamesCompleted: state.gamesCompleted,
        achievements: state.achievements,
        lastSaved: Date.now()
      };
      
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progressData));
      } catch (error) {
        console.error("Failed to save progress:", error);
      }
    },

    loadProgress: () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const progressData = JSON.parse(saved);
          set({
            totalScore: progressData.totalScore || 0,
            gamesCompleted: progressData.gamesCompleted || 0,
            achievements: progressData.achievements || []
          });
        }
      } catch (error) {
        console.error("Failed to load progress:", error);
      }
    },

    resetProgress: () => {
      set({
        totalScore: 0,
        gamesCompleted: 0,
        achievements: []
      });
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        console.error("Failed to reset progress:", error);
      }
    }
  }))
);
