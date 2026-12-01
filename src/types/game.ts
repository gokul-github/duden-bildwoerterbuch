export type BaseArticle = 'der' | 'die' | 'das';
export type ArticleType = BaseArticle | 'die*';

export type WordKind = 'noun' | 'verb' | 'adjective' | 'color' | 'number';

export type ChapterGroup = 'ich' | 'zuhause' | 'essen' | 'draussen' | 'welt' | 'sprache';

export interface Chapter {
  id: string;
  title: string;
  article: ArticleType;
  english: string;
  pages: string;
  emoji: string;
  group: ChapterGroup;
  themeBg: string;
  themeBorder: string;
  themeAccent: string;
  description: string;
  hasArticles?: boolean; // false for pure non-noun chapters (numbers, colors, verbs, adjectives)
}

export interface VocabWord {
  id: string;
  chapterId: string;
  wordKind: WordKind;
  article?: ArticleType;
  baseArticle?: BaseArticle;
  word: string;
  isPlural: boolean;
  english: string;
  emoji: string;
  pageNumber: number;
  starter: boolean; // Top priority everyday words for a 4-year-old
  spokenPhrase?: string; // Optional cute short phrase spoken on reward
  colorHex?: string; // Used for Die Farben*
  numberValue?: number; // Used for Die Zahlen*
  oppositeHint?: string; // Used for Eigenschaften*
}

export type GameMode = 'explore' | 'find' | 'article' | 'memory';

export interface WordProgress {
  heardCount: number;
  findCorrect: number;
  findAttempts: number;
  articleCorrect: number;
  articleAttempts: number;
  lastPracticedAt: number;
}

export interface StickerDef {
  id: string;
  name: string;
  article: ArticleType;
  emoji: string;
  chapterId: string;
}

export interface GameSettings {
  showEnglish: boolean;
  speechRate: number; // 0.72 (slow/clear) to 1.0 (normal)
  starterOnly: boolean; // focus on 4yo starter words vs full book
  soundEffects: boolean;
  autoSpeak: boolean;
  focusChapterIds: string[]; // empty = all chapters
}

export interface PlayerProgress {
  stars: number;
  streak: number;
  bestStreak: number;
  unlockedStickers: string[];
  perfectRoundsTowardSticker: number; // 0..2; at 3 all-correct rounds, unlocks a sticker
  wordStats: Record<string, WordProgress>;
  completedRounds: number;
}
