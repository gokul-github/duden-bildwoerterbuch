# Architecture — Duden Bildwörterbuch Kinder-Lernspiel

An interactive, browser-based German vocabulary and article-learning game designed for a 4-year-old expat child, built from **Duden Bildwörterbuch für Kinder** (complete book: pages 6–65).

---

## 1. Design Goals

- **Pre-Reader Friendly (Age 4)**: Audio-first prompts, large tactile buttons, gentle visual feedback, and no harsh error states.
- **Article Mastery (`der` / `die` / `das` + `die*`)**: Consistent color and mascot encoding (`der` = Blue Bear, `die` = Red Fox, `das` = Green Frog, `die*` = Purple/Star Plural) paired with multi-item visuals for plural nouns.
- **Zero-Backend Simplicity**: Runs 100% client-side in any modern desktop or tablet browser, with offline-friendly audio synthesis and `localStorage` persistence.

---

## 2. Tech Stack

| Layer | Technology | Version / Source | Purpose |
| :--- | :--- | :--- | :--- |
| **UI Framework** | React | `^19.1.0` | Component-based game UI, state & modals |
| **Language** | TypeScript | `~5.8.3` | Strict typing for vocabulary, settings & progress |
| **Bundler / Dev Server** | Vite | `^6.3.5` | Local dev server (`HMR`) and static `dist/` production builds |
| **Styling** | Tailwind CSS + `@tailwindcss/vite` | `^4.3.5` | Responsive grid/flex layouts, custom keyframe animations |
| **Typography** | Google Fonts (`Fredoka`, `Nunito`) | Loaded in `index.html` | Rounded, storybook-style headings and labels |
| **Icons & Visuals** | `lucide-react` + Inline SVGs | `^0.511.0` | UI icons, custom SVG illustrations, plural clusters |
| **Speech & Audio** | Web Speech API & Web Audio API | Browser-native | `de-DE` speech synthesis + synthesized chimes/pops |
| **Persistence** | `localStorage` | Browser-native | Saves stars, streaks, stickers, word mastery & settings |
| **Testing** | Vitest | `^3.1.4` | Dataset integrity and game-helper unit tests |
| **Hosting & CI/CD** | GitHub + Vercel | `gokul-github/duden-bildwoerterbuch` | Automatic CDN builds & deploys on push to `main` |

---

## 3. High-Level System Architecture

```mermaid
flowchart TD
    User["4-Year-Old Player / Parent"] --> App["App.tsx (Navigation, State & Modals)"]

    subgraph Views["Interactive Game Views"]
        Explore["ExploreView (Entdecken)"]
        Find["FindGameView (Wo ist...?)"]
        Article["ArticleGameView (der / die / das)"]
        Memory["MemoryGameView (Paare finden)"]
    end

    subgraph Modals["Reward & Parent Modals"]
        Celebrate["CelebrationModal"]
        Stickers["StickerBookModal"]
        Parent["ParentModal (Eltern-Ecke)"]
    end

    subgraph Core["Data, Helpers & Browser APIs"]
        Vocab["data/vocabulary.ts (33 Chapters, Words, Stickers)"]
        Helpers["utils/gameHelpers.ts (Adaptive Rounds & Mastery)"]
        Theme["utils/articleTheme.ts (der/die/das Color & Mascot Map)"]
        Audio["utils/audio.ts (speechSynthesis de-DE + AudioContext)"]
        Store["utils/storage.ts (localStorage Persistence)"]
    end

    App --> Views
    App --> Modals
    Views --> Vocab
    Views --> Helpers
    Views --> Theme
    Views --> Audio
    Modals --> Audio
    App --> Store
```

---

## 4. Directory & Module Structure

```text
├── index.html                        # App entry HTML & Google Fonts (Fredoka, Nunito)
├── package.json                      # Dependencies and npm scripts (dev, build, preview, test)
├── tsconfig.json                     # Strict TypeScript configuration
├── vite.config.ts                    # Vite + React + Tailwind CSS v4 plugin config
└── src/
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind import & custom animations (pop, wiggle, float)
    ├── App.tsx                       # Root state, home chapter map, mode switcher, modals
    ├── types/
    │   └── game.ts                   # Core TypeScript interfaces (Chapter, VocabWord, etc.)
    ├── data/
    │   └── vocabulary.ts             # 18 Duden chapters (p. 6–40), vocabulary & 18 stickers
    ├── utils/
    │   ├── articleTheme.ts           # Color palette & mascots for der / die / das / die*
    │   ├── audio.ts                  # German TTS (speechSynthesis) & Web Audio sound effects
    │   ├── gameHelpers.ts            # Session filtering, adaptive word picking, mastery stats
    │   ├── gameHelpers.test.ts       # Vitest unit tests for dataset & round logic
    │   └── storage.ts                # localStorage read/write for GameSettings & PlayerProgress
    └── components/
        ├── ArticleBadge.tsx          # Color-coded article pill (with * marker for plurals)
        ├── WordVisual.tsx            # Custom SVG icons + multi-item clusters for plural nouns
        ├── ExploreView.tsx           # Tap-to-hear picture dictionary with article filters
        ├── FindGameView.tsx          # 5-question audio comprehension quiz ("Wo ist...?")
        ├── ArticleGameView.tsx       # 5-question article sorting into der/die/das buckets
        ├── MemoryGameView.tsx        # 6-pair (12-card) spoken memory matching game
        ├── CelebrationModal.tsx      # Round-end star fanfare & new sticker unlock reveal
        ├── StickerBookModal.tsx      # Collectible German sticker album (18 stickers)
        └── ParentModal.tsx           # Math-gated parent progress & settings dashboard
```

---

## 5. Key Subsystems

### 5.1 Vocabulary & Pedagogical Model (`src/data/vocabulary.ts`, `src/utils/articleTheme.ts`)
- Covers all **33 chapters** across Duden pages 6–65, including nouns (*Der Spielplatz*, *Der Verkehr*, *Der Bauernhof*, *Der Wald*, *Der Ausflug*, *Die Jahreszeiten\**, *Die Feste\**, *Das Wetter*, *Die Erde & Der Weltraum*, etc.) as well as non-noun concepts (*Die Zahlen\**, *Die Farben\**, *Tätigkeiten\**, *Eigenschaften\**, and *Der Sport* activities).
- Each `VocabWord` stores:
  - `wordKind` (`'noun' | 'verb' | 'adjective' | 'color' | 'number'`)
  - `article` (`'der' | 'die' | 'das' | 'die*'`), `baseArticle`, and `isPlural` for nouns
  - `colorHex` for colors, `numberValue` for numbers, and `oppositeHint` for adjectives
  - `starter: boolean` to separate core everyday 4-year-old words from the full book vocabulary
  - `pageNumber` referencing the original Duden page
- **Color & Mascot Coding**:
  - `der` → Blue (`🐻 Blauer Bär`)
  - `die` → Rose-Red (`🦊 Roter Fuchs`)
  - `das` → Green (`🐸 Grüner Frosch`)
  - `die*` → Purple (`★` Mehrzahl / plural badge + multi-emoji cluster in `WordVisual.tsx`)
  - Non-nouns (`color`, `number`, `verb`, `adjective`) omit `der/die/das` buckets and feature custom color-feather SVGs, counted dot grids, and full support in **Entdecken**, **Wo ist...?**, and **Memory**.

### 5.2 Adaptive Round Selection (`src/utils/gameHelpers.ts`)
- `getWordsForSession` filters words by chapter (or parent-selected `focusChapterIds`) and `starterOnly` preference.
- `pickRoundWords` scores candidate words using prior accuracy (`correct / attempts`), unseen-word boost, and random jitter so words needing practice appear more often without feeling repetitive.
- `buildFindChoices` guarantees 4 unique options containing the target word, falling back to the full vocabulary pool if a filtered set is smaller than 4.

### 5.3 Speech & Sound Engine (`src/utils/audio.ts`)
- **German Speech (`speakGerman`)**: Uses `window.speechSynthesis`, selecting a local `de-DE` voice where available, slightly elevated pitch (`1.06`) for warmth, and parent-configurable speed (`0.65x`–`1.05x`, default `0.82x`).
- **Synthesized Sound Effects**: Uses browser `AudioContext` oscillators (`playSuccessChime`, `playGentleTryAgain`, `playPopSound`, `playCelebrationFanfare`) with zero external audio asset dependencies.

### 5.4 Client-Side Persistence (`src/utils/storage.ts`)
Two versioned `localStorage` keys store all state locally on the device:
- `duden_lernspiel_settings_v1` (`GameSettings`): English helper toggle, speech rate, starter-only toggle, sound effects, auto-speak, and focus chapter IDs.
- `duden_lernspiel_progress_v1` (`PlayerProgress`): Stars earned, current/best streak, unlocked sticker IDs, completed rounds, and per-word `heardCount`, `findCorrect/Attempts`, and `articleCorrect/Attempts`.

### 5.5 Parent Dashboard (`src/components/ParentModal.tsx`)
- Guarded by a simple math gate (`3 + 4 = ?`) to prevent accidental changes by a 4-year-old.
- Displays words explored, stars, completed rounds, and per-article accuracy (`der` / `die` / `das`).
- Allows tuning speech speed, toggling English translations (off by default for immersion), choosing weekly focus chapters, or resetting progress.

---

## 6. Testing, Build & Deployment

### Local Commands
```bash
npm install        # Install dependencies
npm test           # Run Vitest unit tests (src/utils/gameHelpers.test.ts)
npm run build      # Type-check (tsc -b) and build production bundle to dist/
npm run dev        # Start local Vite dev server
npm run preview    # Serve production dist/ build locally
```

### Continuous Deployment (GitHub → Vercel)
1. Source code is hosted on GitHub (`gokul-github/duden-bildwoerterbuch`, production branch `main`).
2. Pushing to `main` notifies Vercel via the **Vercel GitHub App** webhook.
3. Vercel builds the Vite project (`vite build` → `dist/`) and atomically promotes the new build to **`https://duden-bildwoerterbuch.vercel.app`**.
4. Non-`main` branches and Pull Requests receive isolated Vercel preview URLs without modifying production.
