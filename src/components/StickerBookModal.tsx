import React from 'react';
import { X, Volume2 } from 'lucide-react';
import { STICKERS } from '../data/vocabulary';
import { GameSettings } from '../types/game';
import { getArticleStyle } from '../utils/articleTheme';
import { playPopSound, speakGerman } from '../utils/audio';
import { PERFECT_ROUNDS_FOR_STICKER } from '../utils/gameHelpers';
import { ArticleBadge } from './ArticleBadge';

interface StickerBookModalProps {
  unlockedStickers: string[];
  perfectRoundsTowardSticker: number;
  settings: GameSettings;
  onClose: () => void;
}

export const StickerBookModal: React.FC<StickerBookModalProps> = ({
  unlockedStickers,
  perfectRoundsTowardSticker,
  settings,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[88vh] bg-[#FFFBF2] rounded-4xl border-4 border-amber-300 shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-amber-100 border-b-2 border-amber-200">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-amber-950">
              Mein Stickerbuch 🌟
            </h2>
            <p className="text-sm font-bold text-amber-800">
              {unlockedStickers.length} von {STICKERS.length} Stickern gesammelt!
            </p>
            <p className="text-xs font-bold text-purple-700 mt-0.5">
              Nächster Sticker: {perfectRoundsTowardSticker} / {PERFECT_ROUNDS_FOR_STICKER} Runden ohne Fehler 🌟
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-11 h-11 rounded-2xl bg-white hover:bg-rose-50 text-slate-700 flex items-center justify-center border-2 border-amber-200 cursor-pointer"
            aria-label="Schließen"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {STICKERS.map((sticker) => {
            const unlocked = unlockedStickers.includes(sticker.id);
            const st = getArticleStyle(sticker.article);
            const baseArt = sticker.article === 'die*' ? 'die' : sticker.article;

            return (
              <button
                key={sticker.id}
                disabled={!unlocked}
                onClick={() => {
                  if (!unlocked) return;
                  playPopSound(settings.soundEffects);
                  speakGerman(`${baseArt} ${sticker.name}`, settings.speechRate);
                }}
                className={`card-tactile rounded-3xl p-4 border-3 flex flex-col items-center justify-center text-center transition ${
                  unlocked
                    ? 'bg-white cursor-pointer shadow-sm hover:shadow-md'
                    : 'bg-slate-100/80 border-slate-200 opacity-60 cursor-default'
                }`}
                style={{
                  borderColor: unlocked ? st.border : undefined,
                  borderBottomWidth: '6px',
                }}
              >
                <div className={`text-5xl mb-2 ${unlocked ? '' : 'grayscale opacity-30'}`}>
                  {sticker.emoji}
                </div>
                {unlocked ? (
                  <>
                    <ArticleBadge article={sticker.article} size="sm" />
                    <span className="font-display font-bold text-slate-800 mt-1 flex items-center gap-1">
                      {sticker.name}
                      <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-bold text-slate-400">
                    Spiele weiter! 🔒
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
