import React, { useState, useEffect } from "react";
import { useGameProgress } from "../../lib/stores/useGameProgress";
import { getRomanticMessage } from "../../lib/romanticMessages";

const ProgressSystem: React.FC = () => {
  const { totalScore, achievements, gamesCompleted } = useGameProgress();
  const [currentMessage, setCurrentMessage] = useState("");
  const [showAchievement, setShowAchievement] = useState<string | null>(null);
  const [lastAchievementCount, setLastAchievementCount] = useState(0);

  // Update romantic message based on progress
  useEffect(() => {
    const message = getRomanticMessage(totalScore, gamesCompleted, achievements.length);
    setCurrentMessage(message);
  }, [totalScore, gamesCompleted, achievements.length]);

  // Show new achievement notification
  useEffect(() => {
    if (achievements.length > lastAchievementCount) {
      const newAchievement = achievements[achievements.length - 1];
      setShowAchievement(newAchievement.title);
      setLastAchievementCount(achievements.length);

      setTimeout(() => {
        setShowAchievement(null);
      }, 4000);
    }
  }, [achievements, lastAchievementCount]);

  const getProgressLevel = () => {
    if (totalScore < 100) return { level: 1, progress: totalScore };
    if (totalScore < 500) return { level: 2, progress: (totalScore - 100) / 4 };
    if (totalScore < 1000) return { level: 3, progress: (totalScore - 500) / 5 };
    if (totalScore < 2000) return { level: 4, progress: (totalScore - 1000) / 10 };
    return { level: 5, progress: 100 };
  };

  const progressData = getProgressLevel();

  return (
    <div className="progress-system">
      {/* Progress Bar */}
      <div className="progress-container">
        <div className="progress-info">
          <span className="progress-label">Love Level {progressData.level}</span>
          <span className="progress-score">{totalScore} points</span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${Math.min(progressData.progress, 100)}%` }}
          />
          <div className="progress-hearts">
            {"💖".repeat(Math.min(progressData.level, 5))}
          </div>
        </div>
      </div>

      {/* Romantic Message */}
      {currentMessage && (
        <div className="romantic-message">
          <p className="message-text">{currentMessage}</p>
        </div>
      )}

      {/* Achievement Notification */}
      {showAchievement && (
        <div className="achievement-notification">
          <div className="achievement-content">
            <span className="achievement-icon">🏆</span>
            <div className="achievement-text">
              <h4>Achievement Unlocked!</h4>
              <p>{showAchievement}</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="quick-stats">
        <div className="stat-badge">
          <span className="stat-icon">🎮</span>
          <span className="stat-count">{gamesCompleted}</span>
        </div>
        <div className="stat-badge">
          <span className="stat-icon">🏆</span>
          <span className="stat-count">{achievements.length}</span>
        </div>
      </div>
    </div>
  );
};

export default ProgressSystem;
