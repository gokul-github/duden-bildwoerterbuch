export type BaseArticle = 'der' | 'die' | 'das';
export type ArticleType = BaseArticle | 'die*';

export type ChapterGroup = 'ich' | 'zuhause' | 'essen' | 'draussen' | 'welt';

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
}

export interface VocabWord {
  id: string;
  chapterId: string;
  article: ArticleType;
  baseArticle: BaseArticle;
  word: string;
  isPlural: boolean;
  english: string;
  emoji: string;
  pageNumber: number;
  starter: boolean; // Top priority everyday words for a 4-year-old
  spokenPhrase?: string; // Optional cute short phrase spoken on reward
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
  wordStats: Record<string, WordProgress>;
  completedRounds: number;
}
