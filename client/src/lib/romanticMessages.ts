// Romantic messages system that responds to player progress

export interface RomanticMessage {
  message: string;
  trigger: {
    minScore?: number;
    minGames?: number;
    minAchievements?: number;
    special?: string;
  };
  weight: number; // Higher weight = more likely to show
}

const romanticMessages: RomanticMessage[] = [
  // Starting messages
  {
    message: "Welcome to our love garden, beautiful! 🌸💕",
    trigger: { minScore: 0 },
    weight: 10
  },
  {
    message: "Every flower here represents my love for you 🌺❤️",
    trigger: { minScore: 0 },
    weight: 8
  },
  {
    message: "You make my heart bloom like the prettiest flower 🌷💖",
    trigger: { minScore: 0 },
    weight: 9
  },
  
  // Progress-based messages
  {
    message: "Look how our love garden is growing! Just like my feelings for you 🌻💕",
    trigger: { minScore: 50 },
    weight: 7
  },
  {
    message: "You're becoming quite the flower expert, my love! 🌸🥰",
    trigger: { minScore: 100 },
    weight: 6
  },
  {
    message: "Every point you earn makes my heart skip a beat 💓🌺",
    trigger: { minScore: 200 },
    weight: 5
  },
  {
    message: "Your dedication to our games shows how much you care 🌷😘",
    trigger: { minScore: 300 },
    weight: 4
  },
  
  // Achievement-based messages
  {
    message: "Your first achievement! I'm so proud of you, sweetheart 🏆💕",
    trigger: { minAchievements: 1 },
    weight: 8
  },
  {
    message: "Another achievement unlocked! You're amazing! ⭐💖",
    trigger: { minAchievements: 3 },
    weight: 6
  },
  {
    message: "Look at all those achievements! You're my champion 🏆👑",
    trigger: { minAchievements: 5 },
    weight: 5
  },
  
  // Game completion messages
  {
    message: "You completed your first game! My heart is so full 💝🌸",
    trigger: { minGames: 1 },
    weight: 9
  },
  {
    message: "Multiple games mastered! You're incredible, my love 🎮💕",
    trigger: { minGames: 3 },
    weight: 7
  },
  {
    message: "Gaming goddess! You've conquered so many levels! 👸🌺",
    trigger: { minGames: 5 },
    weight: 6
  },
  
  // High score messages
  {
    message: "500 love points! Our bond grows stronger every day 💪💖",
    trigger: { minScore: 500 },
    weight: 5
  },
  {
    message: "1000 points of pure love! You're absolutely amazing! 🌟💕",
    trigger: { minScore: 1000 },
    weight: 4
  },
  {
    message: "Over 2000 points! My love for you is infinite! ♾️💝",
    trigger: { minScore: 2000 },
    weight: 3
  },
  
  // Special occasion messages
  {
    message: "Playing at midnight? You're thinking of me 🌙💕",
    trigger: { special: "late_night" },
    weight: 6
  },
  {
    message: "Early morning gaming session? What dedication! ☀️😍",
    trigger: { special: "early_morning" },
    weight: 6
  },
  {
    message: "Taking a break from work to play? I love that! 😘🌸",
    trigger: { special: "daytime" },
    weight: 4
  },
  
  // Random sweet messages
  {
    message: "Just wanted to remind you how much I love you 💕🌹",
    trigger: {},
    weight: 3
  },
  {
    message: "You light up my world like a beautiful sunflower 🌻☀️",
    trigger: {},
    weight: 3
  },
  {
    message: "Every moment with you is like finding a rare flower 🌺✨",
    trigger: {},
    weight: 3
  },
  {
    message: "You're the most beautiful flower in my garden 🌸👑",
    trigger: {},
    weight: 3
  },
  {
    message: "My heart beats in rhythm with your gameplay 💓🎮",
    trigger: {},
    weight: 3
  },
  {
    message: "Distance means nothing when I can make games for you 🌍💕",
    trigger: {},
    weight: 2
  },
  {
    message: "Each flower you collect is a kiss from me 😘🌷",
    trigger: {},
    weight: 4
  },
  {
    message: "You're not just playing games, you're playing with my heart 💖🎯",
    trigger: {},
    weight: 3
  }
];

export function getRomanticMessage(score: number, gamesCompleted: number, achievements: number): string {
  // Filter messages based on current progress
  const eligibleMessages = romanticMessages.filter(msg => {
    const trigger = msg.trigger;
    
    // Check score requirement
    if (trigger.minScore !== undefined && score < trigger.minScore) {
      return false;
    }
    
    // Check games requirement
    if (trigger.minGames !== undefined && gamesCompleted < trigger.minGames) {
      return false;
    }
    
    // Check achievements requirement
    if (trigger.minAchievements !== undefined && achievements < trigger.minAchievements) {
      return false;
    }
    
    // Check special conditions
    if (trigger.special) {
      const hour = new Date().getHours();
      switch (trigger.special) {
        case "late_night":
          if (hour < 22 && hour > 6) return false;
          break;
        case "early_morning":
          if (hour < 5 || hour > 9) return false;
          break;
        case "daytime":
          if (hour < 9 || hour > 17) return false;
          break;
      }
    }
    
    return true;
  });
  
  if (eligibleMessages.length === 0) {
    return "You're amazing, my love! 💕🌸";
  }
  
  // Weighted random selection
  const totalWeight = eligibleMessages.reduce((sum, msg) => sum + msg.weight, 0);
  let random = Math.random() * totalWeight;
  
  for (const message of eligibleMessages) {
    random -= message.weight;
    if (random <= 0) {
      return message.message;
    }
  }
  
  // Fallback to first message
  return eligibleMessages[0].message;
}

// Get a specific message for achievements
export function getAchievementMessage(achievementType: string): string {
  const achievementMessages: Record<string, string> = {
    efficient_matcher: "You matched those flowers so efficiently! My heart skips a beat! 💓🌸",
    speed_demon: "Lightning fast! You're quicker than a hummingbird! 🐦💨",
    master_gardener: "Look at you, my little gardener! Our love is blooming! 🌱💕",
    memory_master: "Your memory is as beautiful as your heart! 🧠💖",
    speed_collector: "Racing through like a fairy! So graceful! 🧚‍♀️✨",
    flower_explorer: "What an adventurous spirit! I love that about you! 🗺️💝"
  };
  
  return achievementMessages[achievementType] || "Amazing achievement, my love! 🏆💕";
}

// Get encouragement message for failures
export function getEncouragementMessage(): string {
  const encouragements = [
    "Don't worry, beautiful! Every flower needs time to bloom 🌱💕",
    "You're still perfect to me, even when you don't win 😘🌸",
    "Try again, my love! I believe in you! 💪💖",
    "Even the most beautiful gardens need tending 🌺👐",
    "You're learning and growing, just like our love! 📈💝",
    "No rush, sweetheart! Take your time and enjoy 🕐💕",
    "Every attempt makes you stronger! 💪🌻",
    "I love watching you play, win or lose! 👀💖"
  ];
  
  return encouragements[Math.floor(Math.random() * encouragements.length)];
}

// Get time-based greeting
export function getTimeBasedGreeting(): string {
  const hour = new Date().getHours();
  
  if (hour < 6) {
    return "Up late thinking of me? How sweet! 🌙💕";
  } else if (hour < 12) {
    return "Good morning, sunshine! Ready to bloom today? ☀️🌸";
  } else if (hour < 17) {
    return "Good afternoon, beautiful! Time for flower games! 🌺☀️";
  } else if (hour < 22) {
    return "Good evening, my love! Let's play together! 🌅💖";
  } else {
    return "Getting cozy for some evening games? Perfect! 🌙🌸";
  }
}
