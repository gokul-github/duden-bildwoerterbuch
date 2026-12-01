import React, { useState } from 'react';
import { X, Lock, RotateCcw, Check } from 'lucide-react';
import { CHAPTERS } from '../data/vocabulary';
import { GameSettings, PlayerProgress } from '../types/game';
import { ARTICLE_THEMES } from '../utils/articleTheme';
import { getMasteryStats } from '../utils/gameHelpers';

interface ParentModalProps {
  settings: GameSettings;
  progress: PlayerProgress;
  onUpdateSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const ParentModal: React.FC<ParentModalProps> = ({
  settings,
  progress,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [mathAnswer, setMathAnswer] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = getMasteryStats(progress);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (mathAnswer.trim() === '7') {
      setUnlocked(true);
    }
  };

  const toggleFocusChapter = (chapterId: string) => {
    const exists = settings.focusChapterIds.includes(chapterId);
    const next = exists
      ? settings.focusChapterIds.filter((id) => id !== chapterId)
      : [...settings.focusChapterIds, chapterId];
    onUpdateSettings({ ...settings, focusChapterIds: next });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] bg-white rounded-4xl border-4 border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-100 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-slate-600" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-800">
              Eltern-Ecke (Parent Settings & Progress)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="p-8 text-center space-y-4">
            <p className="text-slate-600 font-semibold">
              Quick parent check (so little fingers stay in the game!):
            </p>
            <div className="font-display text-3xl font-bold text-slate-800">
              3 + 4 = ?
            </div>
            <div className="flex justify-center gap-2">
              <input
                type="number"
                inputMode="numeric"
                value={mathAnswer}
                onChange={(e) => setMathAnswer(e.target.value)}
                placeholder="?"
                autoFocus
                className="w-24 text-center text-2xl font-bold border-2 border-slate-300 rounded-xl py-2 focus:outline-none focus:border-sky-500"
              />
              <button
                type="submit"
                className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl cursor-pointer"
              >
                Open
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 overflow-y-auto space-y-6">
            {/* Progress Summary */}
            <section className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
              <h3 className="font-display text-lg font-bold text-slate-800">
                Learning Progress (Pages 6–65)
              </h3>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white p-3 rounded-xl border border-slate-200">
                  <div className="text-2xl font-extrabold text-amber-500">
                    {progress.stars} ⭐
                  </div>
                  <div className="text-xs font-bold text-slate-500">Stars Earned</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200">
                  <div className="text-2xl font-extrabold text-sky-600">
                    {stats.practicedWords} / {stats.totalWords}
                  </div>
                  <div className="text-xs font-bold text-slate-500">Words Explored</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200">
                  <div className="text-2xl font-extrabold text-emerald-600">
                    {progress.completedRounds}
                  </div>
                  <div className="text-xs font-bold text-slate-500">Rounds Finished</div>
                </div>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-xl px-3.5 py-2 text-xs font-bold text-purple-800 flex items-center justify-between">
                <span>Next Sticker Progress (requires 3 all-correct rounds):</span>
                <span className="text-sm font-extrabold">
                  {progress.perfectRoundsTowardSticker} / 3 🌟
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1">
                {(['der', 'die', 'das'] as const).map((art) => {
                  const data = stats.byArticle[art];
                  const pct =
                    data.attempts > 0 ? Math.round((data.correct / data.attempts) * 100) : null;
                  const theme = ARTICLE_THEMES[art];
                  return (
                    <div
                      key={art}
                      className="p-2.5 rounded-xl border text-center"
                      style={{ backgroundColor: theme.bgLight, borderColor: theme.border }}
                    >
                      <div className="font-display font-bold" style={{ color: theme.color }}>
                        {art} ({theme.mascotName})
                      </div>
                      <div className="text-xs font-bold text-slate-600 mt-0.5">
                        {pct !== null ? `${pct}% (${data.correct}/${data.attempts})` : 'Not quizzed yet'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Teaching Settings */}
            <section className="space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-800">
                Kid-Friendly Settings
              </h3>

              <label className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                <div>
                  <div className="font-bold text-slate-800">4-Year-Old Starter Vocabulary</div>
                  <div className="text-xs text-slate-500">
                    Focus on concrete everyday words first (uncheck for all {stats.totalWords} book words)
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.starterOnly}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, starterOnly: e.target.checked })
                  }
                  className="w-5 h-5 accent-sky-600"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                <div>
                  <div className="font-bold text-slate-800">Show English Translations</div>
                  <div className="text-xs text-slate-500">
                    Helpful for expat parents reading along; turn off for pure German immersion
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showEnglish}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, showEnglish: e.target.checked })
                  }
                  className="w-5 h-5 accent-sky-600"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                <div>
                  <div className="font-bold text-slate-800">Auto-Speak Prompts</div>
                  <div className="text-xs text-slate-500">
                    Automatically read German prompts aloud on each card
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoSpeak}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, autoSpeak: e.target.checked })
                  }
                  className="w-5 h-5 accent-sky-600"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                <div>
                  <div className="font-bold text-slate-800">Playful Sound Effects</div>
                  <div className="text-xs text-slate-500">Gentle chimes and pops</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.soundEffects}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, soundEffects: e.target.checked })
                  }
                  className="w-5 h-5 accent-sky-600"
                />
              </label>

              <div className="p-3 rounded-2xl border border-slate-200">
                <div className="flex justify-between font-bold text-slate-800 mb-1">
                  <span>German Speech Speed</span>
                  <span className="text-sky-600">{settings.speechRate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.65}
                  max={1.05}
                  step={0.05}
                  value={settings.speechRate}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, speechRate: Number(e.target.value) })
                  }
                  className="w-full accent-sky-600"
                />
                <div className="flex justify-between text-xs text-slate-400 font-semibold">
                  <span>Slow & Clear</span>
                  <span>Natural</span>
                </div>
              </div>
            </section>

            {/* Focus Chapters for Mixed Play */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-slate-800">
                  Focus Chapters for "Alle Themen" Mix
                </h3>
                {settings.focusChapterIds.length > 0 && (
                  <button
                    onClick={() => onUpdateSettings({ ...settings, focusChapterIds: [] })}
                    className="text-xs font-bold text-sky-600 hover:underline cursor-pointer"
                  >
                    Clear filter (use all)
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Optional: pick specific Duden chapters for this week (empty = all 18 chapters).
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {CHAPTERS.map((ch) => {
                  const selected = settings.focusChapterIds.includes(ch.id);
                  return (
                    <button
                      key={ch.id}
                      onClick={() => toggleFocusChapter(ch.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                        selected
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>{ch.emoji}</span>
                      <span>{ch.title}</span>
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Reset */}
            <section className="pt-2 border-t border-slate-200 flex items-center justify-between">
              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Stars & Progress</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-rose-700">Sure?</span>
                  <button
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-1 bg-rose-600 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Yes, reset
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
              <button
                onClick={onClose}
                className="px-5 py-2 bg-slate-800 text-white font-bold rounded-xl cursor-pointer"
              >
                Done
              </button>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
