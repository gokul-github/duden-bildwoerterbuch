import { describe, expect, it } from 'vitest';
import { CHAPTERS, STICKERS, VOCAB_WORDS } from '../data/vocabulary';
import { DEFAULT_PROGRESS, DEFAULT_SETTINGS } from './storage';
import {
  buildFindChoices,
  evaluateStickerUnlock,
  formatSpokenWord,
  getMasteryStats,
  getWordsForSession,
  pickNextStickerToUnlock,
  pickRoundWords,
} from './gameHelpers';

describe('Duden Bildwörterbuch Vocabulary Dataset', () => {
  it('has unique IDs for all 33 chapters, words, and 30 stickers', () => {
    expect(CHAPTERS).toHaveLength(33);
    expect(STICKERS).toHaveLength(30);

    const chapterIds = new Set(CHAPTERS.map((c) => c.id));
    expect(chapterIds.size).toBe(CHAPTERS.length);

    const wordIds = new Set(VOCAB_WORDS.map((w) => w.id));
    expect(wordIds.size).toBe(VOCAB_WORDS.length);

    const stickerIds = new Set(STICKERS.map((s) => s.id));
    expect(stickerIds.size).toBe(STICKERS.length);
  });

  it('links every word and sticker to a valid chapter with consistent wordKind/article fields', () => {
    const chapterIds = new Set(CHAPTERS.map((c) => c.id));
    for (const word of VOCAB_WORDS) {
      expect(chapterIds.has(word.chapterId)).toBe(true);

      if (word.wordKind === 'noun') {
        expect(word.article).toBeDefined();
        if (word.article === 'die*') {
          expect(word.isPlural).toBe(true);
          expect(word.baseArticle).toBe('die');
        } else {
          expect(word.isPlural).toBe(false);
          expect(word.baseArticle).toBe(word.article);
        }
      } else {
        expect(word.article).toBeUndefined();
        expect(word.baseArticle).toBeUndefined();
        if (word.wordKind === 'color') {
          expect(word.colorHex).toBeTruthy();
        }
        if (word.wordKind === 'number') {
          expect(typeof word.numberValue).toBe('number');
        }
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

  it('filters nounsOnly properly for Artikel-Zauber and formats spoken words', () => {
    const colorNouns = getWordsForSession('farben', DEFAULT_SETTINGS, { nounsOnly: true });
    expect(colorNouns).toHaveLength(0);

    const sportNouns = getWordsForSession('sport', DEFAULT_SETTINGS, { nounsOnly: true });
    expect(sportNouns.length).toBeGreaterThan(0);
    expect(sportNouns.every((w) => w.wordKind === 'noun')).toBe(true);

    const colorWord = getWordsForSession('farben', DEFAULT_SETTINGS)[0];
    expect(formatSpokenWord(colorWord)).toBe(colorWord.word);

    const nounWord = getWordsForSession('zoo', DEFAULT_SETTINGS)[0];
    expect(formatSpokenWord(nounWord)).toBe(`${nounWord.baseArticle} ${nounWord.word}`);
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

  it('requires 3 all-correct rounds to unlock each sticker', () => {
    // Imperfect round does not advance or unlock
    const imperfect = evaluateStickerUnlock(1, false, 'zoo', DEFAULT_PROGRESS.unlockedStickers);
    expect(imperfect.nextPerfectCount).toBe(1);
    expect(imperfect.unlockedSticker).toBeNull();

    // 1st and 2nd all-correct rounds increment counter without unlocking
    const round1 = evaluateStickerUnlock(0, true, 'zoo', DEFAULT_PROGRESS.unlockedStickers);
    expect(round1.nextPerfectCount).toBe(1);
    expect(round1.unlockedSticker).toBeNull();

    const round2 = evaluateStickerUnlock(round1.nextPerfectCount, true, 'zoo', DEFAULT_PROGRESS.unlockedStickers);
    expect(round2.nextPerfectCount).toBe(2);
    expect(round2.unlockedSticker).toBeNull();

    // 3rd all-correct round unlocks a sticker and resets counter to 0
    const round3 = evaluateStickerUnlock(round2.nextPerfectCount, true, 'zoo', DEFAULT_PROGRESS.unlockedStickers);
    expect(round3.nextPerfectCount).toBe(0);
    expect(round3.unlockedSticker).not.toBeNull();
    expect(round3.unlockedSticker?.chapterId).toBe('zoo');
  });
});
