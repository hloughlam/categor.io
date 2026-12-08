export type GamePhase = 'lobby' | 'play' | 'reveal' | 'finals';

export type RoundEndMode = 'first' | 'plus5' | 'plus10';

export type Category = {
  id: string;
  label: string;
};

export type CategoryPack = {
  id: string;
  name: string;
  description: string;
  categories: Category[];
};

export type Player = {
  id: string;
  name: string;
  color: string;
  isHost: boolean;
  isYou: boolean;
  isNpc: boolean;
};

export type GameSettings = {
  playerLimit: 4 | 6 | 8;
  roundCount: 3 | 5 | 7;
  roundSeconds: 45 | 60 | 90;
  roundEndMode: RoundEndMode;
  packIds: string[];
};

export type Answers = Record<string, Record<string, string>>;

export type ScoreReason = 'empty' | 'invalid' | 'unique' | 'shared';

export type CategoryScore = {
  categoryId: string;
  playerId: string;
  answer: string;
  points: number;
  reason: ScoreReason;
  confirmed?: boolean;
};

export type RoundScore = {
  breakdown: CategoryScore[];
  totals: Record<string, number>;
};

export type Game = {
  code: string;
  phase: GamePhase;
  letter: string;
  usedLetters: string[];
  players: Player[];
  categories: Category[];
  settings: GameSettings;
  answers: Answers;
  score: RoundScore | null;
  totals: Record<string, number>;
  roundNumber: number;
  checking?: boolean;
};

export const defaultSettings: GameSettings = {
  playerLimit: 4,
  roundCount: 3,
  roundSeconds: 60,
  roundEndMode: 'plus5',
  packIds: ['general'],
};
