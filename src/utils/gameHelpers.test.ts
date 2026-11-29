import { describe, expect, it } from 'vitest';
import { CHAPTERS, STICKERS, VOCAB_WORDS } from '../data/vocabulary';
import { DEFAULT_PROGRESS, DEFAULT_SETTINGS } from './storage';
import {
  buildFindChoices,
  getMasteryStats,
  getWordsForSession,
  pickNextStickerToUnlock,
  pickRoundWords,
} from './gameHelpers';

describe('Duden Bildwörterbuch Vocabulary Dataset', () => {
  it('has unique IDs for all chapters, words, and stickers', () => {
    const chapterIds = new Set(CHAPTERS.map((c) => c.id));
    expect(chapterIds.size).toBe(CHAPTERS.length);

    const wordIds = new Set(VOCAB_WORDS.map((w) => w.id));
    expect(wordIds.size).toBe(VOCAB_WORDS.length);

    const stickerIds = new Set(STICKERS.map((s) => s.id));
    expect(stickerIds.size).toBe(STICKERS.length);
  });

  it('links every word and sticker to a valid chapter with consistent plural/article fields', () => {
    const chapterIds = new Set(CHAPTERS.map((c) => c.id));
    for (const word of VOCAB_WORDS) {
      expect(chapterIds.has(word.chapterId)).toBe(true);
      if (word.article === 'die*') {
        expect(word.isPlural).toBe(true);
        expect(word.baseArticle).toBe('die');
      } else {
        expect(word.isPlural).toBe(false);
        expect(word.baseArticle).toBe(word.article);
      }
      expect(word.word.length).toBeGreaterThan(0);
      expect(word.english.length).toBeGreaterThan(0);
    }

    for (const sticker of STICKERS) {
      expect(chapterIds.has(sticker.chapterId)).toBe(true);
    }
  });

  it('ensures every chapter has at least 4 starter words for quiz rounds', () => {
    for (const chapter of CHAPTERS) {
      const words = getWordsForSession(chapter.id, {
        ...DEFAULT_SETTINGS,
        starterOnly: true,
      });
      expect(words.length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('Game Helper Mechanics', () => {
  it('builds 4 unique choices containing the target word', () => {
    const pool = getWordsForSession('zoo', DEFAULT_SETTINGS);
    const target = pool[0];
    const choices = buildFindChoices(target, pool, 4);
    expect(choices).toHaveLength(4);
    expect(choices.some((c) => c.id === target.id)).toBe(true);
    expect(new Set(choices.map((c) => c.id)).size).toBe(4);
  });

  it('picks round words and unlocks next sticker deterministically when filtered', () => {
    const pool = getWordsForSession('all', DEFAULT_SETTINGS);
    const picked = pickRoundWords(pool, DEFAULT_PROGRESS, 5);
    expect(picked).toHaveLength(5);

    const sticker = pickNextStickerToUnlock('zoo', DEFAULT_PROGRESS.unlockedStickers);
    expect(sticker).not.toBeNull();
    expect(sticker?.chapterId).toBe('zoo');

    const stats = getMasteryStats(DEFAULT_PROGRESS);
    expect(stats.totalWords).toBe(VOCAB_WORDS.length);
    expect(stats.practicedWords).toBe(0);
  });
});
