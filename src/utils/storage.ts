import { GameSettings, PlayerProgress } from '../types/game';

const SETTINGS_KEY = 'duden_lernspiel_settings_v1';
const PROGRESS_KEY = 'duden_lernspiel_progress_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  showEnglish: false, // Immersion first! Parents can toggle on anytime
  speechRate: 0.82, // Clear, slightly gentle pace for a 4-year-old
  starterOnly: true, // Focus on most concrete 4yo words first
  soundEffects: true,
  autoSpeak: true,
  focusChapterIds: [],
};

export const DEFAULT_PROGRESS: PlayerProgress = {
  stars: 0,
  streak: 0,
  bestStreak: 0,
  unlockedStickers: ['stk_badeente'], // Start with 1 friendly welcome sticker!
  perfectRoundsTowardSticker: 0,
  wordStats: {},
  completedRounds: 0,
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      unlockedStickers: Array.isArray(parsed.unlockedStickers)
        ? parsed.unlockedStickers
        : DEFAULT_PROGRESS.unlockedStickers,
      perfectRoundsTowardSticker:
        typeof parsed.perfectRoundsTowardSticker === 'number'
          ? parsed.perfectRoundsTowardSticker
          : 0,
      wordStats: parsed.wordStats || {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}
