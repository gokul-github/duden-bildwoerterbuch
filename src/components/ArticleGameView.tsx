import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, ArrowRight, Sparkles, Search } from 'lucide-react';
import { BaseArticle, Chapter, GameMode, GameSettings, PlayerProgress, VocabWord } from '../types/game';
import { ARTICLE_THEMES, getArticleStyle } from '../utils/articleTheme';
import { playGentleTryAgain, playSuccessChime, speakGerman } from '../utils/audio';
import { getWordsForSession, pickRoundWords } from '../utils/gameHelpers';
import { ArticleBadge } from './ArticleBadge';
import { WordVisual } from './WordVisual';

interface ArticleGameViewProps {
  chapter: Chapter | null;
  settings: GameSettings;
  progress: PlayerProgress;
  onRecordAnswer: (wordId: string, mode: 'article', correct: boolean) => void;
  onRoundComplete: (starsEarned: number, isAllCorrect: boolean) => void;
  onSwitchMode?: (mode: GameMode) => void;
}

const ROUND_LENGTH = 5;

export const ArticleGameView: React.FC<ArticleGameViewProps> = ({
  chapter,
  settings,
  progress,
  onRecordAnswer,
  onRoundComplete,
  onSwitchMode,
}) => {
  const pool = useMemo(
    () => getWordsForSession(chapter ? chapter.id : 'all', settings, { nounsOnly: true }),
    [chapter, settings]
  );

  const [targets, setTargets] = useState<VocabWord[]>(() =>
    pickRoundWords(pool, progress, ROUND_LENGTH)
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wiggleArticle, setWiggleArticle] = useState<BaseArticle | null>(null);
  const [missedThisQuestion, setMissedThisQuestion] = useState(false);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState('Welcher Artikel passt? Blau, Rot oder Grün?');

  const currentWord = targets[questionIndex];

  useEffect(() => {
    const fresh = pickRoundWords(pool, progress, ROUND_LENGTH);
    setTargets(fresh);
    setQuestionIndex(0);
    setSolved(false);
    setWiggleArticle(null);
    setMissedThisQuestion(false);
    setFirstTryCorrectCount(0);
    setFeedback('Welcher Artikel passt? Blau, Rot oder Grün?');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter?.id, settings.starterOnly]);

  const speakWordOnly = useCallback(
    (word: VocabWord) => {
      speakGerman(word.word, settings.speechRate);
    },
    [settings.speechRate]
  );

  useEffect(() => {
    if (currentWord && settings.autoSpeak && !solved) {
      const timer = setTimeout(() => speakWordOnly(currentWord), 220);
      return () => clearTimeout(timer);
    }
  }, [currentWord, questionIndex, settings.autoSpeak, solved, speakWordOnly]);

  // Chapters like Zahlen, Farben, Tätigkeiten, Eigenschaften have no der/die/das nouns
  if (pool.length === 0 || !currentWord || !currentWord.article || !currentWord.baseArticle) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 text-center border-3 border-amber-200 shadow-sm space-y-4">
        <div className="text-5xl">{chapter ? chapter.emoji : '✨'}</div>
        <h2 className="font-display text-2xl font-extrabold text-slate-800">
          Hier gibt es kein „der, die, das“!
        </h2>
        <p className="text-slate-600 font-semibold">
          In „{chapter?.title}“ lernst du {chapter?.english} ohne Artikel. Probier lieber das
          Suchspiel oder Memory!
        </p>
        {onSwitchMode && (
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => onSwitchMode('find')}
              className="card-tactile inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-bold px-5 py-3 rounded-2xl border-b-4 border-amber-600 cursor-pointer"
            >
              <Search className="w-5 h-5" />
              <span>Wo ist...? spielen</span>
            </button>
            <button
              onClick={() => onSwitchMode('memory')}
              className="card-tactile inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold px-5 py-3 rounded-2xl border-b-4 border-emerald-700 cursor-pointer"
            >
              <span>Memory spielen</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  const solvedStyle = getArticleStyle(currentWord.article);

  const handleSelectArticle = (chosen: BaseArticle) => {
    if (solved) return;

    if (chosen === currentWord.baseArticle) {
      setSolved(true);
      playSuccessChime(settings.soundEffects);
      speakGerman(`Ja! ${currentWord.baseArticle} ${currentWord.word}!`, settings.speechRate);
      setFeedback(`Richtig! ${currentWord.baseArticle} ${currentWord.word}!`);
      onRecordAnswer(currentWord.id, 'article', !missedThisQuestion);
      if (!missedThisQuestion) {
        setFirstTryCorrectCount((c) => c + 1);
      }
    } else {
      setWiggleArticle(chosen);
      setMissedThisQuestion(true);
      playGentleTryAgain(settings.soundEffects);
      speakGerman(`Nicht ${chosen}. Probier noch einmal!`, settings.speechRate);
      setFeedback(`Fast! Nicht „${chosen}“ — probier noch einmal!`);
      setTimeout(() => setWiggleArticle(null), 450);
    }
  };

  const handleNext = () => {
    if (questionIndex + 1 >= targets.length) {
      const allCorrect = firstTryCorrectCount === targets.length;
      const earned = Math.max(2, firstTryCorrectCount + (solved ? 1 : 0));
      onRoundComplete(earned, allCorrect);
    } else {
      setQuestionIndex((i) => i + 1);
      setSolved(false);
      setWiggleArticle(null);
      setMissedThisQuestion(false);
      setFeedback('Welcher Artikel passt? Blau, Rot oder Grün?');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Progress Dots */}
      <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border-2 border-amber-100 shadow-xs">
        <div className="flex items-center gap-2">
          {targets.map((t, idx) => (
            <div
              key={t.id}
              className={`h-3.5 rounded-full transition-all ${
                idx < questionIndex
                  ? 'w-8 bg-emerald-400'
                  : idx === questionIndex
                  ? 'w-10 bg-sky-500 ring-2 ring-sky-200'
                  : 'w-3.5 bg-slate-200'
              }`}
            />
          ))}
        </div>
        <span className="font-display font-bold text-slate-600 text-sm">
          Artikel {questionIndex + 1} / {targets.length}
        </span>
      </div>

      {/* Main Mystery Word Card */}
      <div
        className="rounded-3xl p-6 sm:p-8 border-3 bg-white text-center shadow-sm transition-all"
        style={{
          borderColor: solved ? solvedStyle.border : '#E2E8F0',
          backgroundColor: solved ? solvedStyle.bgLight : '#FFFFFF',
        }}
      >
        <div className="flex flex-col items-center">
          <div className="mb-3 animate-float">
            <WordVisual word={currentWord} size="lg" />
          </div>

          {currentWord.isPlural && (
            <div className="inline-flex items-center gap-1.5 bg-purple-100 text-purple-800 font-bold text-xs sm:text-sm px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Tipp: Es sind viele (*) — in der Mehrzahl ist es immer „die“!</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 my-2">
            {solved ? (
              <div className="animate-pop">
                <ArticleBadge article={currentWord.article} size="lg" showStarNote />
              </div>
            ) : (
              <span className="inline-flex items-center justify-center w-20 h-12 rounded-2xl border-3 border-dashed border-slate-300 bg-slate-50 font-display text-2xl font-bold text-slate-400">
                ?
              </span>
            )}
            <span className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
              {currentWord.word}
            </span>
          </div>

          {settings.showEnglish && (
            <p className="text-sm text-slate-500 font-semibold">({currentWord.english})</p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() =>
                solved
                  ? speakGerman(`${currentWord.baseArticle} ${currentWord.word}`, settings.speechRate)
                  : speakWordOnly(currentWord)
              }
              className="card-tactile inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold px-5 py-2.5 rounded-2xl border-b-4 border-amber-600 cursor-pointer"
            >
              <Volume2 className="w-5 h-5" />
              <span>Anhören</span>
            </button>
          </div>

          <p
            className={`mt-3 font-bold text-base ${
              solved ? 'text-emerald-700' : 'text-slate-600'
            }`}
          >
            {feedback}
          </p>
        </div>
      </div>

      {/* 3 Huge Color-Coded Article Mascot Buckets */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {(['der', 'die', 'das'] as BaseArticle[]).map((art) => {
          const theme = ARTICLE_THEMES[art];
          const isWiggling = wiggleArticle === art;
          const isChosenCorrect = solved && currentWord.baseArticle === art;

          return (
            <button
              key={art}
              onClick={() => handleSelectArticle(art)}
              disabled={solved}
              className={`card-tactile flex flex-col items-center justify-center py-5 px-3 rounded-3xl border-3 cursor-pointer shadow-sm transition-all ${
                isWiggling ? 'animate-wiggle opacity-75' : ''
              } ${
                isChosenCorrect
                  ? 'animate-pop ring-4 ring-amber-300 scale-105'
                  : solved
                  ? 'opacity-45'
                  : 'hover:scale-[1.03]'
              }`}
              style={{
                backgroundColor: theme.bgPill,
                borderColor: theme.shadow,
                borderBottomWidth: '8px',
                color: '#FFFFFF',
              }}
            >
              <span className="text-4xl sm:text-5xl mb-1 drop-shadow-xs">
                {theme.mascotEmoji}
              </span>
              <span className="font-display text-3xl sm:text-4xl font-extrabold tracking-wide">
                {art}
              </span>
              <span className="text-[11px] sm:text-xs font-bold opacity-90 mt-0.5">
                {theme.mascotName}
              </span>
            </button>
          );
        })}
      </div>

      {solved && (
        <div className="flex justify-center pt-1">
          <button
            onClick={handleNext}
            className="card-tactile inline-flex items-center gap-3 bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-2xl px-8 py-4 rounded-3xl border-b-6 border-emerald-700 shadow-lg cursor-pointer animate-pop"
          >
            <span>
              {questionIndex + 1 >= targets.length ? 'Sterne abholen!' : 'Weiter!'}
            </span>
            <ArrowRight className="w-7 h-7" />
          </button>
        </div>
      )}
    </div>
  );
};
