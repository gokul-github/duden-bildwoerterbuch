import React from 'react';
import { VocabWord } from '../types/game';

interface WordVisualProps {
  word: VocabWord;
  size?: 'sm' | 'md' | 'lg';
}

function CustomSvgIcon({ id }: { id: string }) {
  switch (id) {
    case 'bad_badeente':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <ellipse cx="40" cy="64" rx="26" ry="7" fill="#BAE6FD" />
          <path d="M20 44 C18 32, 34 30, 44 36 C56 42, 66 36, 62 50 C59 60, 24 62, 20 44 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
          <circle cx="29" cy="27" r="12" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
          <path d="M18 27 L9 30 L18 33 Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="26" cy="24" r="2.3" fill="#1E293B" />
          <circle cx="26.8" cy="23.2" r="0.8" fill="#FFFFFF" />
          <path d="M36 42 C44 40, 50 45, 46 51 C42 54, 34 51, 36 42 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.8" />
        </svg>
      );
    case 'lad_brezel':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <path
            d="M40 20 C24 14, 14 26, 20 38 C24 46, 36 42, 40 34 C44 42, 56 46, 60 38 C66 26, 56 14, 40 20 Z M22 38 C16 50, 26 62, 40 56 C54 62, 64 50, 58 38"
            fill="none"
            stroke="#B45309"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M40 20 C24 14, 14 26, 20 38 C24 46, 36 42, 40 34 C44 42, 56 46, 60 38 C66 26, 56 14, 40 20 Z M22 38 C16 50, 26 62, 40 56 C54 62, 64 50, 58 38"
            fill="none"
            stroke="#D97706"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="24" r="1.8" fill="#FFFBEB" />
          <circle cx="53" cy="24" r="1.8" fill="#FFFBEB" />
          <circle cx="24" cy="48" r="1.8" fill="#FFFBEB" />
          <circle cx="56" cy="48" r="1.8" fill="#FFFBEB" />
          <circle cx="40" cy="56" r="1.8" fill="#FFFBEB" />
        </svg>
      );
    case 'bau_schaufel':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <line x1="56" y1="16" x2="31" y2="44" stroke="#92400E" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M52 12 L64 20 L60 25 L48 17 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <path d="M22 40 L39 55 C31 64, 19 67, 13 62 C8 57, 13 46, 22 40 Z" fill="#94A3B8" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'lad_floete':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <g transform="rotate(-30 40 40)">
            <rect x="10" y="34" width="60" height="11" rx="5" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
            <circle cx="28" cy="39.5" r="2" fill="#451A03" />
            <circle cx="37" cy="39.5" r="2" fill="#451A03" />
            <circle cx="46" cy="39.5" r="2" fill="#451A03" />
            <circle cx="55" cy="39.5" r="2" fill="#451A03" />
          </g>
          <text x="56" y="24" fontSize="14">🎵</text>
        </svg>
      );
    case 'bad_haarbuerste':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <g transform="rotate(-25 40 40)">
            <rect x="36" y="45" width="8" height="24" rx="4" fill="#EC4899" stroke="#9D174D" strokeWidth="2" />
            <ellipse cx="40" cy="29" rx="14" ry="18" fill="#F472B6" stroke="#9D174D" strokeWidth="2.5" />
            <ellipse cx="40" cy="29" rx="9" ry="13" fill="#FCE7F3" />
            <circle cx="37" cy="23" r="1.4" fill="#9D174D" />
            <circle cx="43" cy="23" r="1.4" fill="#9D174D" />
            <circle cx="37" cy="29" r="1.4" fill="#9D174D" />
            <circle cx="43" cy="29" r="1.4" fill="#9D174D" />
            <circle cx="37" cy="35" r="1.4" fill="#9D174D" />
            <circle cx="43" cy="35" r="1.4" fill="#9D174D" />
          </g>
        </svg>
      );
    case 'sch_tafel':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <rect x="10" y="16" width="60" height="44" rx="4" fill="#15803D" stroke="#92400E" strokeWidth="5" />
          <circle cx="40" cy="38" r="11" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="3 2" />
          <text x="24" y="54" fill="#FEF08A" fontSize="9" fontWeight="bold">ABC</text>
        </svg>
      );
    case 'st_ampel':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <rect x="36" y="58" width="8" height="16" fill="#64748B" />
          <rect x="26" y="10" width="28" height="50" rx="8" fill="#334155" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="40" cy="22" r="6" fill="#EF4444" />
          <circle cx="40" cy="35" r="6" fill="#FACC15" />
          <circle cx="40" cy="48" r="6" fill="#22C55E" />
        </svg>
      );
    case 'kz_ball':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <circle cx="40" cy="40" r="24" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <circle cx="31" cy="30" r="5" fill="#FFFFFF" />
          <circle cx="49" cy="33" r="4.5" fill="#FFFFFF" />
          <circle cx="38" cy="49" r="5.5" fill="#FFFFFF" />
          <circle cx="52" cy="49" r="3.5" fill="#FFFFFF" />
        </svg>
      );
    case 'mkt_bohnen':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
          <path d="M18 50 C24 28, 34 18, 42 16 C40 30, 32 46, 22 54 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path d="M36 56 C42 34, 52 22, 60 20 C58 34, 50 50, 40 58 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <path d="M26 60 C34 40, 44 30, 52 28 C50 42, 42 54, 30 62 Z" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
        </svg>
      );
    default:
      return null;
  }
}

function ColorFeatherSvg({ colorHex }: { colorHex: string }) {
  if (colorHex === 'rainbow') {
    return (
      <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="buntGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="25%" stopColor="#FACC15" />
            <stop offset="50%" stopColor="#22C55E" />
            <stop offset="75%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
        </defs>
        <path
          d="M58 14 C38 14, 24 30, 22 52 C38 50, 56 36, 58 14 Z"
          fill="url(#buntGrad)"
          stroke="#475569"
          strokeWidth="2.5"
        />
        <line x1="16" y1="64" x2="54" y2="18" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  const isVeryLight = colorHex.toUpperCase() === '#F8FAFC';
  return (
    <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
      <path
        d="M58 14 C38 14, 24 30, 22 52 C38 50, 56 36, 58 14 Z"
        fill={colorHex}
        stroke={isVeryLight ? '#64748B' : '#334155'}
        strokeWidth="2.5"
      />
      <line
        x1="16"
        y1="64"
        x2="54"
        y2="18"
        stroke={isVeryLight ? '#64748B' : '#1E293B'}
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

const CUSTOM_SVG_IDS = new Set([
  'bad_badeente',
  'lad_brezel',
  'bau_schaufel',
  'lad_floete',
  'bad_haarbuerste',
  'sch_tafel',
  'st_ampel',
  'kz_ball',
  'mkt_bohnen',
]);

export const WordVisual: React.FC<WordVisualProps> = ({ word, size = 'md' }) => {
  const boxSize =
    size === 'lg' ? 'w-28 h-28' : size === 'sm' ? 'w-14 h-14' : 'w-20 h-20';
  const emojiSize =
    size === 'lg' ? 'text-7xl' : size === 'sm' ? 'text-4xl' : 'text-5xl';
  const pluralEmojiSize =
    size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-2xl' : 'text-3xl';

  if (word.wordKind === 'color' && word.colorHex) {
    return (
      <div className={`relative flex items-center justify-center select-none ${boxSize}`}>
        <ColorFeatherSvg colorHex={word.colorHex} />
      </div>
    );
  }

  if (word.wordKind === 'number' && word.numberValue !== undefined) {
    const val = word.numberValue;
    const textClass =
      size === 'lg' ? 'text-5xl' : size === 'sm' ? 'text-2xl' : 'text-3xl';
    return (
      <div
        className={`relative flex flex-col items-center justify-center select-none rounded-2xl bg-sky-50 border-2 border-sky-200 ${boxSize}`}
      >
        <span className={`font-display font-extrabold text-sky-700 leading-none ${textClass}`}>
          {val}
        </span>
        {val <= 10 && (
          <div className="flex flex-wrap justify-center gap-0.5 px-1.5 mt-1">
            {Array.from({ length: val }).map((_, idx) => (
              <span
                key={idx}
                className={`${size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'} rounded-full bg-amber-400 border border-amber-600`}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (CUSTOM_SVG_IDS.has(word.id)) {
    return (
      <div className={`relative flex items-center justify-center select-none ${boxSize}`}>
        <CustomSvgIcon id={word.id} />
        {word.isPlural && (
          <span
            className="absolute -top-1 -right-1 bg-purple-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full shadow"
            title="Mehrzahl (Plural)"
          >
            ★
          </span>
        )}
      </div>
    );
  }

  // For plural words (*), show multiple items visually just like Duden page 2!
  if (word.isPlural) {
    return (
      <div className={`relative flex items-center justify-center select-none ${boxSize}`}>
        <div className="grid grid-cols-2 gap-0.5 place-items-center leading-none">
          <span className={`${pluralEmojiSize} -rotate-6`}>{word.emoji}</span>
          <span className={`${pluralEmojiSize} rotate-6 translate-y-1`}>{word.emoji}</span>
          <span className={`${pluralEmojiSize} col-span-2 -mt-1`}>{word.emoji}</span>
        </div>
        <span
          className="absolute -top-1 -right-1 bg-amber-400 text-amber-950 border border-amber-600 text-[11px] font-extrabold px-1.5 py-0.5 rounded-full shadow-sm"
          title="Mehrzahl (viele!)"
        >
          ★
        </span>
      </div>
    );
  }

  return (
    <div className={`relative flex items-center justify-center select-none ${boxSize}`}>
      <span className={`${emojiSize} leading-none drop-shadow-sm`}>{word.emoji}</span>
    </div>
  );
};
