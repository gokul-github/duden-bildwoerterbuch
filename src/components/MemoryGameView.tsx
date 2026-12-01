import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Chapter, GameSettings, PlayerProgress, VocabWord } from '../types/game';
import { getArticleStyle } from '../utils/articleTheme';
import { playPopSound, playSuccessChime, speakGerman } from '../utils/audio';
import {
  formatSpokenWord,
  getWordsForSession,
  pickRoundWords,
  shuffleArray,
} from '../utils/gameHelpers';
import { ArticleBadge } from './ArticleBadge';
import { WordVisual } from './WordVisual';

interface MemoryGameViewProps {
  chapter: Chapter | null;
  settings: GameSettings;
  progress: PlayerProgress;
  onWordHeard: (wordId: string) => void;
  onRoundComplete: (starsEarned: number, isAllCorrect: boolean) => void;
}

interface MemoryCard {
  uid: string;
  word: VocabWord;
}

const PAIR_COUNT = 6;

export const MemoryGameView: React.FC<MemoryGameViewProps> = ({
  chapter,
  settings,
  progress,
  onWordHeard,
  onRoundComplete,
}) => {
  const pool = useMemo(
    () => getWordsForSession(chapter ? chapter.id : 'all', settings),
    [chapter, settings]
  );

  const buildDeck = () => {
    const picked = pickRoundWords(pool, progress, PAIR_COUNT);
    const doubled: MemoryCard[] = picked.flatMap((word) => [
      { uid: `${word.id}_a`, word },
      { uid: `${word.id}_b`, word },
    ]);
    return shuffleArray(doubled);
  };

  const [cards, setCards] = useState<MemoryCard[]>(buildDeck);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedWordIds, setMatchedWordIds] = useState<string[]>([]);
  const [seenCardIds, setSeenCardIds] = useState<string[]>([]);
  const [hadKnownMistake, setHadKnownMistake] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    setCards(buildDeck());
    setFlippedIds([]);
    setMatchedWordIds([]);
    setSeenCardIds([]);
    setHadKnownMistake(false);
    setLocked(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter?.id, settings.starterOnly]);

  const handleRestart = () => {
    setCards(buildDeck());
    setFlippedIds([]);
    setMatchedWordIds([]);
    setSeenCardIds([]);
    setHadKnownMistake(false);
    setLocked(false);
  };

  const handleFlip = (card: MemoryCard) => {
    if (locked) return;
    if (flippedIds.includes(card.uid) || matchedWordIds.includes(card.word.id)) return;

    playPopSound(settings.soundEffects);
    speakGerman(formatSpokenWord(card.word), settings.speechRate);
    onWordHeard(card.word.id);

    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setLocked(true);
      const firstCard = cards.find((c) => c.uid === nextFlipped[0]);
      if (firstCard && firstCard.word.id === card.word.id) {
        setTimeout(() => {
          playSuccessChime(settings.soundEffects);
          const nextMatched = [...matchedWordIds, card.word.id];
          setMatchedWordIds(nextMatched);
          setFlippedIds([]);
          setLocked(false);

          if (nextMatched.length === cards.length / 2) {
            setTimeout(() => onRoundComplete(4, !hadKnownMistake), 500);
          }
        }, 450);
      } else {
        // Count as a memory mistake if she already saw the partner of firstCard or card earlier
        const firstPartnerSeen =
          firstCard &&
          seenCardIds.some(
            (uid) =>
              uid !== firstCard.uid &&
              (uid === `${firstCard.word.id}_a` || uid === `${firstCard.word.id}_b`)
          );
        const secondSeenBefore = seenCardIds.includes(card.uid);
        const mistakeNow = Boolean(firstPartnerSeen || secondSeenBefore);
        if (mistakeNow) {
          setHadKnownMistake(true);
        }
        setSeenCardIds((prev) =>
          Array.from(new Set([...prev, ...(firstCard ? [firstCard.uid] : []), card.uid]))
        );

        setTimeout(() => {
          setFlippedIds([]);
          setLocked(false);
        }, 950);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border-2 border-amber-100 shadow-xs">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-800">
            Paare finden! 🃏
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-500">
            Gefunden: {matchedWordIds.length} / {cards.length / 2} Paare
          </p>
        </div>

        <button
          onClick={handleRestart}
          className="card-tactile inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm px-4 py-2 rounded-xl cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Neu mischen</span>
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((card) => {
          const isMatched = matchedWordIds.includes(card.word.id);
          const isFaceUp = isMatched || flippedIds.includes(card.uid);
          const st = card.word.article ? getArticleStyle(card.word.article) : null;

          return (
            <button
              key={card.uid}
              onClick={() => handleFlip(card)}
              className={`card-tactile aspect-square rounded-3xl border-3 flex flex-col items-center justify-center p-2 cursor-pointer transition-all shadow-sm ${
                isMatched
                  ? 'animate-pop ring-3 ring-emerald-400'
                  : isFaceUp
                  ? 'bg-white'
                  : 'bg-gradient-to-br from-amber-300 to-orange-300 border-amber-500 hover:from-amber-200 hover:to-orange-200'
              }`}
              style={{
                borderBottomWidth: '6px',
                borderColor: isFaceUp ? st?.border || '#93C5FD' : '#D97706',
                backgroundColor: isMatched ? st?.bgLight || '#ECFDF5' : isFaceUp ? '#FFFFFF' : undefined,
              }}
            >
              {isFaceUp ? (
                <>
                  <WordVisual word={card.word} size="sm" />
                  <div className="mt-1.5 flex flex-col items-center gap-0.5">
                    {card.word.article && (
                      <ArticleBadge article={card.word.article} size="sm" />
                    )}
                    <span className="font-display text-xs sm:text-sm font-bold text-slate-800 leading-tight text-center">
                      {card.word.word}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center text-amber-950/80">
                  <span className="text-3xl sm:text-4xl">🌟</span>
                  <span className="font-display text-xs font-bold mt-1">DUDEN</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
