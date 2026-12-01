import React, { useMemo, useState } from 'react';
import { Volume2, Sparkles, Search, Shapes, Grid2X2 } from 'lucide-react';
import { ArticleType, Chapter, GameMode, GameSettings, VocabWord, WordKind } from '../types/game';
import { VOCAB_WORDS } from '../data/vocabulary';
import { getArticleStyle } from '../utils/articleTheme';
import { playPopSound, speakGerman } from '../utils/audio';
import { formatSpokenWord } from '../utils/gameHelpers';
import { ArticleBadge } from './ArticleBadge';
import { WordVisual } from './WordVisual';

interface ExploreViewProps {
  chapter: Chapter | null; // null = "Alle Themen"
  settings: GameSettings;
  onWordHeard: (wordId: string) => void;
  onSwitchMode: (mode: GameMode) => void;
}

const KIND_BADGE: Record<Exclude<WordKind, 'noun'>, { label: string; bg: string; color: string; border: string }> = {
  color: { label: 'Farbe', bg: '#FDF2F8', color: '#BE185D', border: '#F9A8D4' },
  number: { label: 'Zahl', bg: '#EFF6FF', color: '#1D4ED8', border: '#93C5FD' },
  verb: { label: 'Aktion', bg: '#ECFDF5', color: '#047857', border: '#6EE7B7' },
  adjective: { label: 'Eigenschaft', bg: '#F5F3FF', color: '#6D28D9', border: '#C4B5FD' },
};

export const ExploreView: React.FC<ExploreViewProps> = ({
  chapter,
  settings,
  onWordHeard,
  onSwitchMode,
}) => {
  const [articleFilter, setArticleFilter] = useState<'all' | ArticleType>('all');
  const [activeWordId, setActiveWordId] = useState<string | null>(null);

  const chapterHasNouns = useMemo(() => {
    const list = chapter ? VOCAB_WORDS.filter((w) => w.chapterId === chapter.id) : VOCAB_WORDS;
    return list.some((w) => w.wordKind === 'noun');
  }, [chapter]);

  const chapterWords = useMemo(() => {
    let list = chapter
      ? VOCAB_WORDS.filter((w) => w.chapterId === chapter.id)
      : VOCAB_WORDS;
    if (settings.starterOnly) {
      const starter = list.filter((w) => w.starter);
      if (starter.length > 0) list = starter;
    }
    if (articleFilter !== 'all') {
      list = list.filter((w) => w.article === articleFilter);
    }
    return list;
  }, [chapter, settings.starterOnly, articleFilter]);

  const handleTapWord = (word: VocabWord) => {
    setActiveWordId(word.id);
    playPopSound(settings.soundEffects);
    speakGerman(formatSpokenWord(word), settings.speechRate);
    onWordHeard(word.id);
  };

  return (
    <div className="space-y-5">
      {/* Chapter Banner + Quick Play Launcher */}
      <div
        className="rounded-3xl p-5 border-2 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        style={{
          backgroundColor: chapter ? chapter.themeBg : '#FEF3C7',
          borderColor: chapter ? chapter.themeBorder : '#FDE68A',
        }}
      >
        <div className="flex items-center gap-4">
          <div className="text-5xl bg-white/90 w-20 h-20 rounded-2xl flex items-center justify-center shadow-sm border border-white">
            {chapter ? chapter.emoji : '📖'}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {chapter && <ArticleBadge article={chapter.article} size="sm" />}
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
                {chapter ? chapter.title : 'Alle Wörter entdecken'}
              </h2>
              {chapter && (
                <span className="text-xs font-bold bg-white/80 text-slate-600 px-2.5 py-1 rounded-full">
                  Duden S. {chapter.pages}
                </span>
              )}
            </div>
            <p className="text-slate-600 font-semibold mt-1">
              {chapter
                ? chapter.description
                : 'Tippe auf ein Bild und hör genau zu!'}
            </p>
            {settings.showEnglish && chapter && (
              <p className="text-xs text-slate-500 mt-0.5">{chapter.english}</p>
            )}
          </div>
        </div>

        {/* Jump directly into games for this chapter */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onSwitchMode('find')}
            className="card-tactile flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold px-4 py-2.5 rounded-2xl border-b-4 border-amber-600 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Wo ist...?</span>
          </button>
          {chapterHasNouns && (
            <button
              onClick={() => onSwitchMode('article')}
              className="card-tactile flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-white font-bold px-4 py-2.5 rounded-2xl border-b-4 border-sky-700 cursor-pointer"
            >
              <Shapes className="w-4 h-4" />
              <span>der / die / das</span>
            </button>
          )}
          <button
            onClick={() => onSwitchMode('memory')}
            className="card-tactile flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-4 py-2.5 rounded-2xl border-b-4 border-emerald-700 cursor-pointer"
          >
            <Grid2X2 className="w-4 h-4" />
            <span>Memory</span>
          </button>
        </div>
      </div>

      {/* Color-Coded Article Filter Bar (shown when nouns exist) */}
      {chapterHasNouns && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-3 border-2 border-amber-100 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setArticleFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-sm cursor-pointer transition ${
                articleFilter === 'all'
                  ? 'bg-slate-800 text-white shadow'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Alle ({chapterWords.length})
            </button>
            {(['der', 'die', 'das', 'die*'] as ArticleType[]).map((art) => {
              const st = getArticleStyle(art);
              const active = articleFilter === art;
              return (
                <button
                  key={art}
                  onClick={() => setArticleFilter(art)}
                  className="px-3.5 py-1.5 rounded-xl font-bold text-sm cursor-pointer transition border-2"
                  style={{
                    backgroundColor: active ? st.bgPill : st.bgLight,
                    color: active ? '#FFFFFF' : st.color,
                    borderColor: st.border,
                  }}
                >
                  {art === 'die*' ? 'die* (viele!)' : art}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>* Sternchen = Mehrzahl (immer „die“!)</span>
          </div>
        </div>
      )}

      {/* Picture Cards Grid */}
      {chapterWords.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border-2 border-dashed border-slate-200">
          <p className="text-lg font-bold text-slate-600">
            Keine Wörter mit diesem Artikel in diesem Kapitel!
          </p>
          <button
            onClick={() => setArticleFilter('all')}
            className="mt-3 px-4 py-2 bg-amber-400 text-amber-950 font-bold rounded-xl cursor-pointer"
          >
            Alle Wörter zeigen
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {chapterWords.map((word) => {
            const isNoun = word.wordKind === 'noun' && Boolean(word.article);
            const nounStyle = isNoun && word.article ? getArticleStyle(word.article) : null;
            const kindStyle = !isNoun
              ? KIND_BADGE[word.wordKind as Exclude<WordKind, 'noun'>]
              : null;

            const borderColor = nounStyle?.border || kindStyle?.border || '#CBD5E1';
            const bgLight = nounStyle?.bgLight || kindStyle?.bg || '#F8FAFC';
            const iconColor = nounStyle?.color || kindStyle?.color || '#334155';
            const isActive = activeWordId === word.id;

            return (
              <button
                key={word.id}
                onClick={() => handleTapWord(word)}
                className={`card-tactile group relative flex flex-col items-center justify-between p-4 rounded-3xl border-3 bg-white cursor-pointer text-center shadow-sm hover:shadow-md transition-all ${
                  isActive ? 'animate-pop ring-4 ring-amber-300' : ''
                }`}
                style={{
                  borderColor,
                  borderBottomWidth: '6px',
                  backgroundColor: isActive ? bgLight : '#FFFFFF',
                }}
              >
                <div className="w-full flex items-center justify-between mb-1">
                  {word.article ? (
                    <ArticleBadge article={word.article} size="sm" />
                  ) : (
                    <span
                      className="text-xs font-extrabold px-2 py-0.5 rounded-lg"
                      style={{
                        backgroundColor: kindStyle?.bg,
                        color: kindStyle?.color,
                      }}
                    >
                      {kindStyle?.label}
                    </span>
                  )}
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center transition"
                    style={{ backgroundColor: bgLight, color: iconColor }}
                  >
                    <Volume2 className="w-4 h-4" />
                  </span>
                </div>

                <div className="my-2">
                  <WordVisual word={word} size="md" />
                </div>

                <div className="w-full">
                  <div className="font-display text-lg sm:text-xl font-bold text-slate-800 leading-tight break-words">
                    {word.word}
                  </div>
                  {word.oppositeHint && (
                    <div className="text-[11px] font-bold text-purple-600 mt-0.5">
                      ↔ {word.oppositeHint}
                    </div>
                  )}
                  {settings.showEnglish && (
                    <div className="text-xs text-slate-500 font-semibold mt-0.5">
                      {word.english}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
