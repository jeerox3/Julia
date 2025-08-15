import React, { useEffect, useState } from "react";
import { useGameProgress } from "../../lib/stores/useGameProgress";
import { romanticMessages } from "../../lib/romanticMessages";

interface ProgressSystemProps {
  visible?: boolean;
}

const ProgressSystem: React.FC<ProgressSystemProps> = ({ visible = true }) => {
  const { totalScore, achievements, gamesCompleted } = useGameProgress();
  const [currentMessage, setCurrentMessage] = useState("");
  const [showAchievement, setShowAchievement] = useState<string | null>(null);

  // Update romantic message based on progress
  useEffect(() => {
    const message = romanticMessages.getMessageForScore(totalScore);
    setCurrentMessage(message);
  }, [totalScore]);

  // Show achievement notifications
  useEffect(() => {
    if (achievements.length > 0) {
      const latestAchievement = achievements[achievements.length - 1];
      if (Date.now() - latestAchievement.unlockedAt < 5000) { // Show for 5 seconds
        setShowAchievement(latestAchievement.title);
        setTimeout(() => setShowAchievement(null), 3000);
      }
    }
  }, [achievements]);

  if (!visible) return null;

  return (
    <div className="progress-system">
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

      {/* Progress Indicators */}
      <div className="progress-indicators">
        <div className="progress-bar">
          <div className="progress-label">Love Level</div>
          <div className="progress-track">
            <div 
              className="progress-fill"
              style={{ width: `${Math.min((totalScore / 1000) * 100, 100)}%` }}
            ></div>
          </div>
          <div className="progress-text">{totalScore}/1000</div>
        </div>
      </div>
    </div>
  );
};

export default ProgressSystem;