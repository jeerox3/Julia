export interface RomanticMessage {
  id: string;
  text: string;
  minScore: number;
  maxScore?: number;
}

const messages: RomanticMessage[] = [
  {
    id: "start",
    text: "Welcome to our love garden, my beautiful flower! 🌸",
    minScore: 0,
    maxScore: 49
  },
  {
    id: "growing",
    text: "Your beauty blooms more with every game we play together 💕",
    minScore: 50,
    maxScore: 149
  },
  {
    id: "flourishing",
    text: "Like flowers in spring, our love grows stronger each day 🌺",
    minScore: 150,
    maxScore: 299
  },
  {
    id: "blossoming",
    text: "You make my heart sing like birds in a flower garden 🌷",
    minScore: 300,
    maxScore: 499
  },
  {
    id: "radiant",
    text: "My love for you is as endless as a field of wildflowers 🌻",
    minScore: 500,
    maxScore: 749
  },
  {
    id: "magnificent",
    text: "You are the most beautiful rose in the garden of my heart 🌹",
    minScore: 750,
    maxScore: 999
  },
  {
    id: "eternal",
    text: "Our love will bloom forever, like the most precious flower 💐",
    minScore: 1000
  }
];

const achievementMessages: Record<string, string> = {
  "first_game": "You took your first step into our love garden! 🌱",
  "efficient_matcher": "Your memory is as beautiful as a flower field! 🌸",
  "speed_demon": "Fast like a butterfly dancing among flowers! 🦋",
  "master_gardener": "You've grown into an amazing gardener, my love! 🌻",
  "memory_master": "Your mind is as sharp as a thorn, but gentle as a petal! 🌺",
  "speed_collector": "Quick as a hummingbird visiting flowers! 🌷",
  "adventure_master": "You've mastered every path in our love garden! 🌿"
};

const romanticMessagesImpl = {
  getMessageForScore: (score: number): string => {
    const message = messages.find(msg => 
      score >= msg.minScore && (msg.maxScore === undefined || score <= msg.maxScore)
    );
    return message?.text || messages[0].text;
  },

  getAchievementMessage: (achievementId: string): string => {
    return achievementMessages[achievementId] || "You've unlocked something special! 💕";
  },

  getAllMessages: (): RomanticMessage[] => {
    return [...messages];
  },

  getRandomMessage: (): string => {
    const randomIndex = Math.floor(Math.random() * messages.length);
    return messages[randomIndex].text;
  }
};

export const romanticMessages = romanticMessagesImpl;