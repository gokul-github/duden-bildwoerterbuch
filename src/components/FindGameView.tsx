import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, Lightbulb, ArrowRight } from 'lucide-react';
import { Chapter, GameSettings, PlayerProgress, VocabWord } from '../types/game';
import { getArticleStyle } from '../utils/articleTheme';
import { playGentleTryAgain, playSuccessChime, speakGerman } from '../utils/audio';
import {
  buildFindChoices,
  formatSpokenWord,
  getWordsForSession,
  pickRoundWords,
} from '../utils/gameHelpers';
import { ArticleBadge } from './ArticleBadge';
import { WordVisual } from './WordVisual';

interface FindGameViewProps {
  chapter: Chapter | null;
  settings: GameSettings;
  progress: PlayerProgress;
  onRecordAnswer: (wordId: string, mode: 'find', correct: boolean) => void;
  onRoundComplete: (starsEarned: number, isAllCorrect: boolean) => void;
}

const ROUND_LENGTH = 5;

export const FindGameView: React.FC<FindGameViewProps> = ({
  chapter,
  settings,
  progress,
  onRecordAnswer,
  onRoundComplete,
}) => {
  const pool = useMemo(
    () => getWordsForSession(chapter ? chapter.id : 'all', settings),
    [chapter, settings]
  );

  const [targets, setTargets] = useState<VocabWord[]>(() =>
    pickRoundWords(pool, progress, ROUND_LENGTH)
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [choices, setChoices] = useState<VocabWord[]>(() =>
    targets[0] ? buildFindChoices(targets[0], pool, 4) : []
  );
  const [wiggleId, setWiggleId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [showColorHint, setShowColorHint] = useState(false);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [missedThisQuestion, setMissedThisQuestion] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string>('Hör genau zu und tippe auf das Bild!');

  const currentTarget = targets[questionIndex];

  // Reset round when chapter or starter filter changes
  useEffect(() => {
    const fresh = pickRoundWords(pool, progress, ROUND_LENGTH);
    setTargets(fresh);
    setQuestionIndex(0);
    setChoices(fresh[0] ? buildFindChoices(fresh[0], pool, 4) : []);
    setSolved(false);
    setWiggleId(null);
    setShowColorHint(false);
    setFirstTryCorrectCount(0);
    setMissedThisQuestion(false);
    setFeedbackMsg('Hör genau zu und tippe auf das Bild!');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter?.id, settings.starterOnly]);

  const speakPrompt = useCallback(
    (target: VocabWord) => {
      speakGerman(`Wo ist ${formatSpokenWord(target)}?`, settings.speechRate);
    },
    [settings.speechRate]
  );

  useEffect(() => {
    if (currentTarget && settings.autoSpeak && !solved) {
      const timer = setTimeout(() => speakPrompt(currentTarget), 220);
      return () => clearTimeout(timer);
    }
  }, [currentTarget, questionIndex, settings.autoSpeak, solved, speakPrompt]);

  if (!currentTarget) return null;

  const isTargetNoun = currentTarget.wordKind === 'noun' && Boolean(currentTarget.article);
  const targetStyle =
    isTargetNoun && currentTarget.article ? getArticleStyle(currentTarget.article) : null;

  const handleChoiceTap = (chosen: VocabWord) => {
    if (solved) return;

    const spokenChosen = formatSpokenWord(chosen);
    const spokenTarget = formatSpokenWord(currentTarget);

    if (chosen.id === currentTarget.id) {
      setSolved(true);
      playSuccessChime(settings.soundEffects);
      const celebrationPhrase =
        currentTarget.spokenPhrase || `Super! Das ist ${spokenTarget}!`;
      speakGerman(celebrationPhrase, settings.speechRate);
      setFeedbackMsg(`Super! Das ist ${spokenTarget}!`);
      onRecordAnswer(currentTarget.id, 'find', !missedThisQuestion);
      if (!missedThisQuestion) {
        setFirstTryCorrectCount((c) => c + 1);
      }
    } else {
      setWiggleId(chosen.id);
      setMissedThisQuestion(true);
      playGentleTryAgain(settings.soundEffects);
      speakGerman(`Das ist ${spokenChosen}. Probier noch einmal!`, settings.speechRate);
      setFeedbackMsg(`Das ist ${spokenChosen} — probier noch einmal!`);
      setTimeout(() => setWiggleId(null), 450);
    }
  };

  const handleNext = () => {
    if (questionIndex + 1 >= targets.length) {
      const allCorrect = firstTryCorrectCount === targets.length;
      const earned = Math.max(2, firstTryCorrectCount + (solved ? 1 : 0));
      onRoundComplete(earned, allCorrect);
    } else {
      const nextIdx = questionIndex + 1;
      const nextTarget = targets[nextIdx];
      setQuestionIndex(nextIdx);
      setChoices(buildFindChoices(nextTarget, pool, 4));
      setSolved(false);
      setWiggleId(null);
      setShowColorHint(false);
      setMissedThisQuestion(false);
      setFeedbackMsg('Hör genau zu und tippe auf das Bild!');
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
                  ? 'w-10 bg-amber-400 ring-2 ring-amber-200'
                  : 'w-3.5 bg-slate-200'
              }`}
            />
          ))}
        </div>
        <span className="font-display font-bold text-slate-600 text-sm">
          Frage {questionIndex + 1} / {targets.length}
        </span>
      </div>

      {/* Prompt Card */}
      <div
        className="rounded-3xl p-6 text-center border-3 shadow-sm transition-colors"
        style={{
          backgroundColor:
            (showColorHint || solved) && targetStyle ? targetStyle.bgLight : '#FFFFFF',
          borderColor:
            (showColorHint || solved) && targetStyle ? targetStyle.border : '#FDE68A',
        }}
      >
        <div className="flex flex-wrap items-center justify-center gap-3 mb-3">
          <button
            onClick={() => speakPrompt(currentTarget)}
            className="card-tactile inline-flex items-center gap-2.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-bold text-lg px-6 py-3 rounded-2xl border-b-4 border-amber-600 cursor-pointer shadow-sm"
          >
            <Volume2 className="w-6 h-6" />
            <span>Noch einmal hören</span>
          </button>

          {!solved && isTargetNoun && (
            <button
              onClick={() => setShowColorHint((h) => !h)}
              className="card-tactile inline-flex items-center gap-1.5 bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-sm px-4 py-3 rounded-2xl border-b-4 border-purple-300 cursor-pointer"
              title="Artikel-Farb-Tipp zeigen"
            >
              <Lightbulb className="w-4 h-4" />
              <span>Farb-Tipp</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-2">
          <span className="font-display text-2xl sm:text-3xl font-bold text-slate-700">
            Wo ist
          </span>
          {currentTarget.article && (
            <ArticleBadge article={currentTarget.article} size="lg" />
          )}
          <span className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            {currentTarget.word}?
          </span>
        </div>

        {settings.showEnglish && (
          <p className="text-sm text-slate-500 font-semibold mt-1">
            (Where is: {currentTarget.english}?)
          </p>
        )}

        <p
          className={`mt-3 text-base font-bold ${
            solved ? 'text-emerald-700' : 'text-slate-600'
          }`}
        >
          {feedbackMsg}
        </p>
      </div>

      {/* 4 Big Picture Choices */}
      <div className="grid grid-cols-2 gap-4 sm:gap-5">
        {choices.map((choice) => {
          const isCorrect = solved && choice.id === currentTarget.id;
          const isWiggling = wiggleId === choice.id;
          const cStyle = choice.article ? getArticleStyle(choice.article) : null;

          return (
            <button
              key={choice.id}
              onClick={() => handleChoiceTap(choice)}
              disabled={solved}
              className={`card-tactile relative flex flex-col items-center justify-center p-6 sm:p-8 rounded-3xl border-3 bg-white cursor-pointer shadow-sm transition-all ${
                isCorrect
                  ? 'animate-pop ring-4 ring-emerald-400 bg-emerald-50 border-emerald-400 scale-[1.02]'
                  : isWiggling
                  ? 'animate-wiggle border-rose-300 bg-rose-50/40'
                  : 'border-slate-200 hover:border-amber-300 hover:shadow-md'
              }`}
              style={{ borderBottomWidth: '7px' }}
            >
              <WordVisual word={choice} size="lg" />

              {solved && (
                <div className="mt-3 flex flex-col items-center gap-1">
                  <div className="flex items-center gap-1.5">
                    {choice.article && <ArticleBadge article={choice.article} size="sm" />}
                    <span className="font-display font-bold text-lg text-slate-800">
                      {choice.word}
                    </span>
                  </div>
                </div>
              )}

              {!solved &&
                showColorHint &&
                isTargetNoun &&
                cStyle &&
                choice.article === currentTarget.article && (
                  <span
                    className="absolute top-3 right-3 w-4 h-4 rounded-full"
                    style={{ backgroundColor: cStyle.bgPill }}
                    title={cStyle.hint}
                  />
                )}
            </button>
          );
        })}
      </div>

      {/* Next Button */}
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
