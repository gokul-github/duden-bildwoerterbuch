import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Grid2X2,
  Search,
  Settings,
  Shapes,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CHAPTERS, STICKERS, VOCAB_WORDS } from './data/vocabulary';
import {
  Chapter,
  ChapterGroup,
  GameMode,
  GameSettings,
  PlayerProgress,
  StickerDef,
} from './types/game';
import { ARTICLE_THEMES, PLURAL_THEME } from './utils/articleTheme';
import { playPopSound, speakGerman, stopSpeaking } from './utils/audio';
import { evaluateStickerUnlock } from './utils/gameHelpers';
import {
  DEFAULT_PROGRESS,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from './utils/storage';
import { ArticleBadge } from './components/ArticleBadge';
import { ArticleGameView } from './components/ArticleGameView';
import { CelebrationModal } from './components/CelebrationModal';
import { ExploreView } from './components/ExploreView';
import { FindGameView } from './components/FindGameView';
import { MemoryGameView } from './components/MemoryGameView';
import { ParentModal } from './components/ParentModal';
import { StickerBookModal } from './components/StickerBookModal';

const GROUP_TABS: { id: 'all' | ChapterGroup; label: string; emoji: string }[] = [
  { id: 'all', label: 'Alle Kapitel', emoji: '📚' },
  { id: 'ich', label: 'Ich & Familie', emoji: '👨‍👩‍👧' },
  { id: 'zuhause', label: 'Zuhause', emoji: '🏡' },
  { id: 'essen', label: 'Essen & Markt', emoji: '🍎' },
  { id: 'draussen', label: 'Stadt & Spielplatz', emoji: '🛝' },
  { id: 'welt', label: 'Natur, Feste & Welt', emoji: '🌍' },
  { id: 'sprache', label: 'Zahlen, Farben & Tun', emoji: '🎨' },
];

export function App() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  const [progress, setProgress] = useState<PlayerProgress>(loadProgress);

  // Navigation: null = Home World Map; 'all' = mixed all chapters; Chapter = specific chapter
  const [selectedScope, setSelectedScope] = useState<'home' | 'all' | Chapter>('home');
  const [mode, setMode] = useState<GameMode>('explore');
  const [groupFilter, setGroupFilter] = useState<'all' | ChapterGroup>('all');
  const [roundNonce, setRoundNonce] = useState(0);

  // Modals
  const [showStickers, setShowStickers] = useState(false);
  const [showParent, setShowParent] = useState(false);
  const [celebration, setCelebration] = useState<{
    starsEarned: number;
    isAllCorrect: boolean;
    perfectRoundsCount: number;
    newSticker: StickerDef | null;
  } | null>(null);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Pre-warm speech synthesis voice list on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => stopSpeaking();
  }, []);

  const activeChapter: Chapter | null =
    selectedScope !== 'home' && selectedScope !== 'all' ? selectedScope : null;

  const handleOpenChapter = (chapter: Chapter, initialMode: GameMode = 'explore') => {
    playPopSound(settings.soundEffects);
    setSelectedScope(chapter);
    setMode(initialMode);
    if (settings.autoSpeak && initialMode === 'explore') {
      const art = chapter.article === 'die*' ? 'die' : chapter.article;
      speakGerman(`${art} ${chapter.title.replace(/^(Der|Die|Das)\s+/i, '')}`, settings.speechRate);
    }
  };

  const handleOpenQuickGame = (initialMode: GameMode) => {
    playPopSound(settings.soundEffects);
    setSelectedScope('all');
    setMode(initialMode);
  };

  const handleGoHome = () => {
    stopSpeaking();
    setCelebration(null);
    setSelectedScope('home');
  };

  const handleWordHeard = (wordId: string) => {
    setProgress((prev) => {
      const existing = prev.wordStats[wordId] || {
        heardCount: 0,
        findCorrect: 0,
        findAttempts: 0,
        articleCorrect: 0,
        articleAttempts: 0,
        lastPracticedAt: 0,
      };
      return {
        ...prev,
        wordStats: {
          ...prev.wordStats,
          [wordId]: {
            ...existing,
            heardCount: existing.heardCount + 1,
            lastPracticedAt: Date.now(),
          },
        },
      };
    });
  };

  const handleRecordAnswer = (
    wordId: string,
    gameMode: 'find' | 'article',
    correct: boolean
  ) => {
    setProgress((prev) => {
      const existing = prev.wordStats[wordId] || {
        heardCount: 0,
        findCorrect: 0,
        findAttempts: 0,
        articleCorrect: 0,
        articleAttempts: 0,
        lastPracticedAt: 0,
      };
      const nextStreak = correct ? prev.streak + 1 : 0;
      return {
        ...prev,
        stars: prev.stars + (correct ? 1 : 0),
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        wordStats: {
          ...prev.wordStats,
          [wordId]: {
            ...existing,
            findAttempts: existing.findAttempts + (gameMode === 'find' ? 1 : 0),
            findCorrect: existing.findCorrect + (gameMode === 'find' && correct ? 1 : 0),
            articleAttempts: existing.articleAttempts + (gameMode === 'article' ? 1 : 0),
            articleCorrect:
              existing.articleCorrect + (gameMode === 'article' && correct ? 1 : 0),
            lastPracticedAt: Date.now(),
          },
        },
      };
    });
  };

  const handleRoundComplete = (starsEarned: number, isAllCorrect: boolean) => {
    const scopeId = activeChapter ? activeChapter.id : 'all';
    const { nextPerfectCount, unlockedSticker } = evaluateStickerUnlock(
      progress.perfectRoundsTowardSticker,
      isAllCorrect,
      scopeId,
      progress.unlockedStickers
    );

    setProgress((prev) => ({
      ...prev,
      stars: prev.stars + starsEarned,
      completedRounds: prev.completedRounds + 1,
      perfectRoundsTowardSticker: nextPerfectCount,
      unlockedStickers: unlockedSticker
        ? [...prev.unlockedStickers, unlockedSticker.id]
        : prev.unlockedStickers,
    }));

    setCelebration({
      starsEarned,
      isAllCorrect,
      perfectRoundsCount: nextPerfectCount,
      newSticker: unlockedSticker,
    });
  };

  const handlePlayAgain = () => {
    setCelebration(null);
    setRoundNonce((n) => n + 1);
  };

  const visibleChapters =
    groupFilter === 'all'
      ? CHAPTERS
      : CHAPTERS.filter((ch) => ch.group === groupFilter);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF2]">
      {/* Classic Duden Red-Yellow-Green Header Ribbon */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b-4 border-amber-200 shadow-xs">
        <div className="h-2 w-full flex">
          <div className="flex-1 bg-rose-600" />
          <div className="flex-1 bg-amber-400" />
          <div className="flex-1 bg-emerald-600" />
        </div>

        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {selectedScope !== 'home' ? (
              <button
                onClick={handleGoHome}
                className="card-tactile inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 font-display font-bold px-3.5 py-2 rounded-2xl border-b-3 border-amber-300 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="hidden sm:inline">Themen</span>
              </button>
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-rose-600 text-white font-display font-extrabold text-xl flex items-center justify-center shadow-sm">
                D
              </div>
            )}

            <div>
              <h1 className="font-display text-lg sm:text-2xl font-extrabold text-slate-800 leading-none">
                Duden Bildwörterbuch
              </h1>
              <p className="text-xs font-bold text-emerald-700 mt-0.5">
                Spielend Deutsch lernen mit der • die • das
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="inline-flex items-center gap-1.5 bg-amber-100 border-2 border-amber-300 px-3 py-1.5 rounded-2xl font-display font-bold text-amber-900"
              title="Gesammelte Sterne"
            >
              <span className="text-lg">⭐</span>
              <span>{progress.stars}</span>
            </div>

            <button
              onClick={() => {
                playPopSound(settings.soundEffects);
                setShowStickers(true);
              }}
              className="card-tactile inline-flex items-center gap-1.5 bg-purple-100 hover:bg-purple-200 border-2 border-purple-300 border-b-4 text-purple-900 font-display font-bold px-3 py-1.5 rounded-2xl cursor-pointer"
            >
              <span>🌟</span>
              <span className="hidden sm:inline">Sticker</span>
              <span className="text-xs bg-white/80 px-1.5 py-0.5 rounded-full">
                {progress.unlockedStickers.length}/{STICKERS.length}
              </span>
            </button>

            <button
              onClick={() => setShowParent(true)}
              className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center border border-slate-200 cursor-pointer"
              title="Eltern-Ecke (Parent Settings)"
              aria-label="Eltern-Ecke"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {selectedScope === 'home' ? (
          <div className="space-y-7">
            {/* Hero Welcome & Quick Games */}
            <section className="bg-gradient-to-br from-amber-100 via-orange-50 to-rose-50 rounded-4xl p-6 sm:p-7 border-3 border-amber-200 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 bg-white/90 text-rose-700 font-bold text-xs px-3 py-1 rounded-full border border-rose-200">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Für kleine Entdecker (ab 4 Jahren)</span>
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-800">
                    Hallo! Lass uns Deutsch spielen! 🎈
                  </h2>
                  <p className="text-slate-600 font-semibold">
                    Wähle ein Spiel oder tippe unten auf ein Kapitel aus deinem Duden
                    Bildwörterbuch (Seiten 6–65 — komplettes Buch!).
                  </p>

                  {/* Article Color Legend */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    {(['der', 'die', 'das'] as const).map((art) => {
                      const t = ARTICLE_THEMES[art];
                      return (
                        <button
                          key={art}
                          onClick={() =>
                            speakGerman(`${art}! ${t.mascotName}`, settings.speechRate)
                          }
                          className="card-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-white font-display font-bold text-sm cursor-pointer shadow-xs"
                          style={{ backgroundColor: t.bgPill }}
                        >
                          <span>{t.mascotEmoji}</span>
                          <span>{art}</span>
                          <Volume2 className="w-3.5 h-3.5 opacity-80" />
                        </button>
                      );
                    })}
                    <button
                      onClick={() =>
                        speakGerman('die mit Sternchen! Viele zusammen!', settings.speechRate)
                      }
                      className="card-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-white font-display font-bold text-sm cursor-pointer shadow-xs"
                      style={{ backgroundColor: PLURAL_THEME.bgPill }}
                    >
                      <span>⭐</span>
                      <span>die* (viele!)</span>
                    </button>
                  </div>
                </div>

                {/* 4 Big Play Mode Tiles */}
                <div className="grid grid-cols-2 gap-3 sm:min-w-[360px]">
                  <button
                    onClick={() => handleOpenQuickGame('find')}
                    className="card-tactile flex flex-col items-center justify-center p-4 rounded-3xl bg-amber-400 hover:bg-amber-300 text-amber-950 border-b-6 border-amber-600 cursor-pointer shadow-sm"
                  >
                    <Search className="w-8 h-8 mb-1" />
                    <span className="font-display text-lg font-extrabold">Wo ist...?</span>
                    <span className="text-xs font-bold opacity-80">Hören & Finden</span>
                  </button>

                  <button
                    onClick={() => handleOpenQuickGame('article')}
                    className="card-tactile flex flex-col items-center justify-center p-4 rounded-3xl bg-sky-500 hover:bg-sky-400 text-white border-b-6 border-sky-700 cursor-pointer shadow-sm"
                  >
                    <Shapes className="w-8 h-8 mb-1" />
                    <span className="font-display text-lg font-extrabold">Artikel-Zauber</span>
                    <span className="text-xs font-bold opacity-90">der • die • das</span>
                  </button>

                  <button
                    onClick={() => handleOpenQuickGame('memory')}
                    className="card-tactile flex flex-col items-center justify-center p-4 rounded-3xl bg-emerald-500 hover:bg-emerald-400 text-white border-b-6 border-emerald-700 cursor-pointer shadow-sm"
                  >
                    <Grid2X2 className="w-8 h-8 mb-1" />
                    <span className="font-display text-lg font-extrabold">Paare finden</span>
                    <span className="text-xs font-bold opacity-90">Memory-Spiel</span>
                  </button>

                  <button
                    onClick={() => handleOpenQuickGame('explore')}
                    className="card-tactile flex flex-col items-center justify-center p-4 rounded-3xl bg-rose-500 hover:bg-rose-400 text-white border-b-6 border-rose-700 cursor-pointer shadow-sm"
                  >
                    <BookOpen className="w-8 h-8 mb-1" />
                    <span className="font-display text-lg font-extrabold">Wörterbuch</span>
                    <span className="text-xs font-bold opacity-90">Alle Bilder</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Chapter Group Filter Pills */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-display text-2xl font-extrabold text-slate-800">
                  Deine Themen-Welt ({visibleChapters.length} Kapitel)
                </h3>

                <div className="flex flex-wrap gap-2">
                  {GROUP_TABS.map((tab) => {
                    const active = groupFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setGroupFilter(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-sm font-bold cursor-pointer transition border-2 ${
                          active
                            ? 'bg-slate-800 text-white border-slate-900 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300'
                        }`}
                      >
                        <span>{tab.emoji}</span>
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 18 Duden Chapter Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleChapters.map((chapter) => {
                  const allCount = VOCAB_WORDS.filter(
                    (w) => w.chapterId === chapter.id
                  ).length;
                  const starterCount = VOCAB_WORDS.filter(
                    (w) => w.chapterId === chapter.id && w.starter
                  ).length;
                  const shownCount = settings.starterOnly ? starterCount : allCount;

                  return (
                    <div
                      key={chapter.id}
                      className="rounded-3xl p-5 border-3 flex flex-col justify-between shadow-xs hover:shadow-md transition-all"
                      style={{
                        backgroundColor: chapter.themeBg,
                        borderColor: chapter.themeBorder,
                        borderBottomWidth: '6px',
                      }}
                    >
                      <button
                        onClick={() => handleOpenChapter(chapter, 'explore')}
                        className="flex items-start gap-4 text-left cursor-pointer group"
                      >
                        <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-4xl shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                          {chapter.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <ArticleBadge article={chapter.article} size="sm" />
                            <span className="text-[11px] font-bold text-slate-500 bg-white/75 px-2 py-0.5 rounded-full">
                              S. {chapter.pages}
                            </span>
                          </div>
                          <h4 className="font-display text-xl font-extrabold text-slate-800 mt-1">
                            {chapter.title}
                          </h4>
                          <p className="text-xs font-bold text-slate-600 mt-0.5">
                            {chapter.description}
                          </p>
                          {settings.showEnglish && (
                            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                              {chapter.english}
                            </p>
                          )}
                        </div>
                      </button>

                      <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-500">
                          {shownCount} Wörter
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleOpenChapter(chapter, 'explore')}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 cursor-pointer"
                          >
                            Entdecken
                          </button>
                          <button
                            onClick={() => handleOpenChapter(chapter, 'find')}
                            className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-extrabold cursor-pointer"
                          >
                            Wo ist?
                          </button>
                          {chapter.hasArticles === false ? (
                            <button
                              onClick={() => handleOpenChapter(chapter, 'memory')}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-extrabold cursor-pointer"
                            >
                              Memory
                            </button>
                          ) : (
                            <button
                              onClick={() => handleOpenChapter(chapter, 'article')}
                              className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold cursor-pointer"
                            >
                              Artikel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Mode Switcher Bar inside Chapter / Mixed Play */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2.5 rounded-3xl border-2 border-amber-100 shadow-xs">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'explore', label: 'Entdecken', icon: BookOpen },
                    { id: 'find', label: 'Wo ist...?', icon: Search },
                    { id: 'article', label: 'der / die / das', icon: Shapes },
                    { id: 'memory', label: 'Memory', icon: Grid2X2 },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = mode === id;
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        stopSpeaking();
                        setMode(id);
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-display font-bold text-sm sm:text-base cursor-pointer transition ${
                        active
                          ? 'bg-slate-800 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-700 hover:bg-amber-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="px-3 text-sm font-bold text-slate-500">
                {activeChapter ? `${activeChapter.emoji} ${activeChapter.title}` : '🌍 Alle Themen'}
              </div>
            </div>

            {mode === 'explore' && (
              <ExploreView
                chapter={activeChapter}
                settings={settings}
                onWordHeard={handleWordHeard}
                onSwitchMode={(nextMode) => setMode(nextMode)}
              />
            )}

            {mode === 'find' && (
              <FindGameView
                key={`find-${activeChapter?.id || 'all'}-${roundNonce}`}
                chapter={activeChapter}
                settings={settings}
                progress={progress}
                onRecordAnswer={handleRecordAnswer}
                onRoundComplete={handleRoundComplete}
              />
            )}

            {mode === 'article' && (
              <ArticleGameView
                key={`article-${activeChapter?.id || 'all'}-${roundNonce}`}
                chapter={activeChapter}
                settings={settings}
                progress={progress}
                onRecordAnswer={handleRecordAnswer}
                onRoundComplete={handleRoundComplete}
                onSwitchMode={(nextMode) => setMode(nextMode)}
              />
            )}

            {mode === 'memory' && (
              <MemoryGameView
                key={`memory-${activeChapter?.id || 'all'}-${roundNonce}`}
                chapter={activeChapter}
                settings={settings}
                progress={progress}
                onWordHeard={handleWordHeard}
                onRoundComplete={handleRoundComplete}
              />
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      {celebration && (
        <CelebrationModal
          starsEarned={celebration.starsEarned}
          isAllCorrect={celebration.isAllCorrect}
          perfectRoundsCount={celebration.perfectRoundsCount}
          newSticker={celebration.newSticker}
          settings={settings}
          onPlayAgain={handlePlayAgain}
          onGoHome={handleGoHome}
        />
      )}

      {showStickers && (
        <StickerBookModal
          unlockedStickers={progress.unlockedStickers}
          perfectRoundsTowardSticker={progress.perfectRoundsTowardSticker}
          settings={settings}
          onClose={() => setShowStickers(false)}
        />
      )}

      {showParent && (
        <ParentModal
          settings={settings}
          progress={progress}
          onUpdateSettings={setSettings}
          onResetProgress={() => setProgress(DEFAULT_PROGRESS)}
          onClose={() => setShowParent(false)}
        />
      )}
    </div>
  );
}

export default App;
