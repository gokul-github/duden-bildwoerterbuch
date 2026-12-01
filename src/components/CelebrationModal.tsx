import React, { useEffect } from 'react';
import { Sparkles, RotateCcw, Home, Trophy } from 'lucide-react';
import { GameSettings, StickerDef } from '../types/game';
import { playCelebrationFanfare, speakGerman } from '../utils/audio';
import { PERFECT_ROUNDS_FOR_STICKER } from '../utils/gameHelpers';
import { ArticleBadge } from './ArticleBadge';

interface CelebrationModalProps {
  starsEarned: number;
  isAllCorrect: boolean;
  perfectRoundsCount: number; // 0..2 after round (or 3 if just unlocked)
  newSticker: StickerDef | null;
  settings: GameSettings;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  starsEarned,
  isAllCorrect,
  perfectRoundsCount,
  newSticker,
  settings,
  onPlayAgain,
  onGoHome,
}) => {
  useEffect(() => {
    playCelebrationFanfare(settings.soundEffects);
    const timer = setTimeout(() => {
      if (newSticker) {
        const baseArt = newSticker.article === 'die*' ? 'die' : newSticker.article;
        speakGerman(
          `Bravo! Dreimal alles richtig! Du hast einen neuen Sticker bekommen: ${baseArt} ${newSticker.name}!`,
          settings.speechRate
        );
      } else if (isAllCorrect) {
        speakGerman('Super! Alles richtig gemacht!', settings.speechRate);
      } else {
        speakGerman('Gut geübt! Probier noch eine Runde ohne Fehler für einen Sticker!', settings.speechRate);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [newSticker, isAllCorrect, settings.soundEffects, settings.speechRate]);

  const filledDots = newSticker ? PERFECT_ROUNDS_FOR_STICKER : perfectRoundsCount;
  const remaining = Math.max(0, PERFECT_ROUNDS_FOR_STICKER - filledDots);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-4xl p-7 text-center border-4 border-amber-300 shadow-2xl animate-pop">
        <div className="text-6xl mb-2 animate-float">{newSticker ? '🏆' : '🎉'}</div>
        <h2 className="font-display text-3xl font-extrabold text-slate-800">
          {isAllCorrect ? 'Alles richtig!' : 'Gut geübt!'}
        </h2>
        <p className="text-slate-600 font-bold mt-1">
          Du hast {starsEarned} Sterne gesammelt!
        </p>

        <div className="flex justify-center gap-2 my-3">
          {Array.from({ length: Math.min(5, starsEarned) }).map((_, i) => (
            <span key={i} className="text-4xl animate-pop">
              ⭐
            </span>
          ))}
        </div>

        {/* 3x All-Correct Sticker Unlock Meter */}
        <div className="my-4 bg-purple-50 border-2 border-purple-200 rounded-3xl p-4">
          <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-700 mb-2">
            <Trophy className="w-4 h-4 text-purple-600" />
            <span>Sticker-Zähler ({filledDots} / {PERFECT_ROUNDS_FOR_STICKER})</span>
          </div>

          <div className="flex justify-center gap-3 my-2">
            {Array.from({ length: PERFECT_ROUNDS_FOR_STICKER }).map((_, idx) => {
              const active = idx < filledDots;
              return (
                <div
                  key={idx}
                  className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center text-2xl transition-all ${
                    active
                      ? 'bg-amber-300 border-amber-500 shadow-sm scale-105'
                      : 'bg-white border-purple-200 opacity-50'
                  }`}
                >
                  {active ? '🌟' : '☆'}
                </div>
              );
            })}
          </div>

          <p className="text-xs sm:text-sm font-bold text-purple-900 mt-1">
            {newSticker
              ? '3× alles richtig! Du hast einen Sticker verdient!'
              : isAllCorrect
              ? `Super! Noch ${remaining}× alles richtig bis zum nächsten Sticker!`
              : 'Für einen Sticker brauchst du 3 Runden ohne Fehler!'}
          </p>
        </div>

        {newSticker && (
          <div className="my-4 bg-gradient-to-br from-amber-50 to-rose-50 border-2 border-amber-200 rounded-3xl p-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-700 bg-amber-200/70 px-3 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Neuer Sticker!</span>
            </div>
            <div className="text-6xl my-2">{newSticker.emoji}</div>
            <div className="flex items-center justify-center gap-2">
              <ArticleBadge article={newSticker.article} size="sm" />
              <span className="font-display text-xl font-bold text-slate-800">
                {newSticker.name}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mt-5">
          <button
            onClick={onPlayAgain}
            className="card-tactile flex-1 inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-lg py-3.5 px-5 rounded-2xl border-b-4 border-emerald-700 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Nochmal!</span>
          </button>
          <button
            onClick={onGoHome}
            className="card-tactile flex-1 inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-bold text-lg py-3.5 px-5 rounded-2xl border-b-4 border-amber-600 cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span>Themen</span>
          </button>
        </div>
      </div>
    </div>
  );
};
