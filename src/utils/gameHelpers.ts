import { STICKERS, VOCAB_WORDS } from '../data/vocabulary';
import { GameSettings, PlayerProgress, StickerDef, VocabWord } from '../types/game';

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function formatSpokenWord(word: VocabWord): string {
  if (word.wordKind === 'noun' && word.baseArticle) {
    return `${word.baseArticle} ${word.word}`;
  }
  return word.word;
}

export function getWordsForSession(
  chapterId: string | 'all',
  settings: GameSettings,
  options?: { nounsOnly?: boolean }
): VocabWord[] {
  let pool = VOCAB_WORDS;

  if (options?.nounsOnly) {
    pool = pool.filter((w) => w.wordKind === 'noun' && Boolean(w.baseArticle));
  }

  if (chapterId !== 'all') {
    pool = pool.filter((w) => w.chapterId === chapterId);
  } else if (settings.focusChapterIds.length > 0) {
    pool = pool.filter((w) => settings.focusChapterIds.includes(w.chapterId));
  }

  if (settings.starterOnly) {
    const starterPool = pool.filter((w) => w.starter);
    if (starterPool.length >= 4) {
      pool = starterPool;
    }
  }

  return pool;
}

/**
 * Picks `count` target words prioritizing words that have been practiced less
 * or missed more often, while keeping randomness so every round feels fresh.
 */
export function pickRoundWords(
  pool: VocabWord[],
  progress: PlayerProgress,
  count = 5
): VocabWord[] {
  if (pool.length <= count) {
    return shuffleArray(pool);
  }

  const scored = pool.map((word) => {
    const stat = progress.wordStats[word.id];
    const attempts = stat ? stat.findAttempts + stat.articleAttempts : 0;
    const correct = stat ? stat.findCorrect + stat.articleCorrect : 0;
    const accuracy = attempts > 0 ? correct / attempts : 0.5;
    // Lower attempts & lower accuracy -> slightly higher priority + random jitter
    const priority = (1 - accuracy) * 2 + (attempts === 0 ? 1.5 : 0) + Math.random() * 2.5;
    return { word, priority };
  });

  scored.sort((a, b) => b.priority - a.priority);
  return shuffleArray(scored.slice(0, count).map((s) => s.word));
}

export function buildFindChoices(target: VocabWord, pool: VocabWord[], choiceCount = 4): VocabWord[] {
  const others = shuffleArray(pool.filter((w) => w.id !== target.id));
  // If chapter pool has < 4 words, supplement from same wordKind or full VOCAB_WORDS
  if (others.length < choiceCount - 1) {
    const sameKind = shuffleArray(
      VOCAB_WORDS.filter(
        (w) => w.id !== target.id && w.wordKind === target.wordKind && !others.some((o) => o.id === w.id)
      )
    );
    others.push(...sameKind);
  }
  if (others.length < choiceCount - 1) {
    const extra = shuffleArray(
      VOCAB_WORDS.filter((w) => w.id !== target.id && !others.some((o) => o.id === w.id))
    );
    others.push(...extra);
  }
  return shuffleArray([target, ...others.slice(0, choiceCount - 1)]);
}

export const PERFECT_ROUNDS_FOR_STICKER = 3;

export function pickNextStickerToUnlock(
  chapterId: string | 'all',
  unlockedStickers: string[]
): StickerDef | null {
  const locked = STICKERS.filter((s) => !unlockedStickers.includes(s.id));
  if (locked.length === 0) return null;

  if (chapterId !== 'all') {
    const chapterMatch = locked.find((s) => s.chapterId === chapterId);
    if (chapterMatch) return chapterMatch;
  }
  return locked[Math.floor(Math.random() * locked.length)];
}

export function evaluateStickerUnlock(
  currentPerfectCount: number,
  isAllCorrect: boolean,
  chapterId: string | 'all',
  unlockedStickers: string[]
): {
  nextPerfectCount: number;
  unlockedSticker: StickerDef | null;
} {
  if (!isAllCorrect) {
    return {
      nextPerfectCount: currentPerfectCount,
      unlockedSticker: null,
    };
  }

  const incremented = currentPerfectCount + 1;
  if (incremented >= PERFECT_ROUNDS_FOR_STICKER) {
    const unlockedSticker = pickNextStickerToUnlock(chapterId, unlockedStickers);
    return {
      nextPerfectCount: 0,
      unlockedSticker,
    };
  }

  return {
    nextPerfectCount: incremented,
    unlockedSticker: null,
  };
}

export function getMasteryStats(progress: PlayerProgress) {
  const byArticle = {
    der: { correct: 0, attempts: 0 },
    die: { correct: 0, attempts: 0 },
    das: { correct: 0, attempts: 0 },
  };

  let practicedWords = 0;
  let masteredWords = 0;

  for (const word of VOCAB_WORDS) {
    const stat = progress.wordStats[word.id];
    if (!stat) continue;
    const totalAttempts = stat.findAttempts + stat.articleAttempts;
    const totalCorrect = stat.findCorrect + stat.articleCorrect;
    if (totalAttempts > 0 || stat.heardCount > 0) {
      practicedWords += 1;
    }
    if (totalCorrect >= 2 && totalCorrect / Math.max(1, totalAttempts) >= 0.75) {
      masteredWords += 1;
    }
    if (word.baseArticle) {
      byArticle[word.baseArticle].correct += stat.articleCorrect;
      byArticle[word.baseArticle].attempts += stat.articleAttempts;
    }
  }

  return {
    totalWords: VOCAB_WORDS.length,
    practicedWords,
    masteredWords,
    byArticle,
  };
}
