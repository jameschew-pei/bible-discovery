export const sectionIds = ['origins', 'abraham', 'jacob', 'joseph'] as const;
export type SectionId = typeof sectionIds[number];
export type Difficulty = 'basic' | 'understanding' | 'advanced';

export interface ChallengeQuestion {
  id: string;
  section: SectionId;
  difficulty: Difficulty;
  event: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctId: string;
  explanation: string;
  scripture: { chapter: number; verses: string; reference: string; sourceUrl: string };
}

export interface ChallengeRound {
  version: number;
  questionIds: string[];
  optionOrders: Record<string, string[]>;
  answers: Record<string, string>;
  questionIndex: number;
  completed: boolean;
  encouragementId: string;
}

export interface ChallengeProgress {
  version: number;
  round: ChallengeRound | null;
  seenIds: string[];
}

export const challengeSections: { id: SectionId; title: string; range: string; description: string }[] = [
  { id: 'origins', title: '世界的起初', range: '創 1–11', description: '創造、伊甸、諾厄與巴貝耳' },
  { id: 'abraham', title: '星空下的許諾', range: '創 12:1–25:18', description: '亞巴郎、撒辣與天主的盟約' },
  { id: 'jacob', title: '家族與新的名字', range: '創 25:19–36:43', description: '依撒格、黎貝加與雅各伯一家' },
  { id: 'joseph', title: '從夢想到重逢', range: '創 37–50', description: '若瑟、兄弟與埃及的歲月' },
];

export const difficultyLabels: Record<Difficulty, string> = { basic: '基礎', understanding: '理解', advanced: '進階' };
export const CHALLENGE_VERSION = 1;
export const ROUND_SIZE = 20;
