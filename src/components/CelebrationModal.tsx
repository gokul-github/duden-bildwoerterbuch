import React, { useEffect } from 'react';
import { Sparkles, RotateCcw, Home } from 'lucide-react';
import { GameSettings, StickerDef } from '../types/game';
import { playCelebrationFanfare, speakGerman } from '../utils/audio';
import { ArticleBadge } from './ArticleBadge';

interface CelebrationModalProps {
  starsEarned: number;
  newSticker: StickerDef | null;
  settings: GameSettings;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  starsEarned,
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
          `Bravo! Du hast einen neuen Sticker bekommen: ${baseArt} ${newSticker.name}!`,
          settings.speechRate
        );
      } else {
        speakGerman('Bravo! Das hast du super gemacht!', settings.speechRate);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [newSticker, settings.soundEffects, settings.speechRate]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-4xl p-7 text-center border-4 border-amber-300 shadow-2xl animate-pop">
        <div className="text-6xl mb-2 animate-float">🎉</div>
        <h2 className="font-display text-3xl font-extrabold text-slate-800">
          Super gemacht!
        </h2>
        <p className="text-slate-600 font-bold mt-1">
          Du hast {starsEarned} Sterne gesammelt!
        </p>

        <div className="flex justify-center gap-2 my-4">
          {Array.from({ length: Math.min(5, starsEarned) }).map((_, i) => (
            <span key={i} className="text-4xl animate-pop">
              ⭐
            </span>
          ))}
        </div>

        {newSticker && (
          <div className="my-5 bg-gradient-to-br from-amber-50 to-rose-50 border-2 border-amber-200 rounded-3xl p-4">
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

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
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
