import { ArticleType, BaseArticle } from '../types/game';

export interface ArticleTheme {
  article: ArticleType;
  label: string;
  color: string;
  bgLight: string;
  bgPill: string;
  border: string;
  shadow: string;
  mascotName: string;
  mascotEmoji: string;
  hint: string;
}

export const ARTICLE_THEMES: Record<BaseArticle, ArticleTheme> = {
  der: {
    article: 'der',
    label: 'der',
    color: '#1D4ED8',
    bgLight: '#EFF6FF',
    bgPill: '#3B82F6',
    border: '#93C5FD',
    shadow: '#1E40AF',
    mascotName: 'Blauer Bär',
    mascotEmoji: '🐻',
    hint: 'Blau = der',
  },
  die: {
    article: 'die',
    label: 'die',
    color: '#BE123C',
    bgLight: '#FFF1F2',
    bgPill: '#F43F5E',
    border: '#FDA4AF',
    shadow: '#9F1239',
    mascotName: 'Roter Fuchs',
    mascotEmoji: '🦊',
    hint: 'Rot = die',
  },
  das: {
    article: 'das',
    label: 'das',
    color: '#15803D',
    bgLight: '#F0FDF4',
    bgPill: '#22C55E',
    border: '#86EFAC',
    shadow: '#166534',
    mascotName: 'Grüner Frosch',
    mascotEmoji: '🐸',
    hint: 'Grün = das',
  },
};

export const PLURAL_THEME = {
  color: '#7E22CE',
  bgLight: '#FAF5FF',
  bgPill: '#A855F7',
  border: '#D8B4FE',
  shadow: '#6B21A8',
  label: 'die*',
  hint: 'Mehrzahl (viele!) = die*',
};

export function getArticleStyle(article: ArticleType) {
  if (article === 'die*') {
    return PLURAL_THEME;
  }
  return ARTICLE_THEMES[article];
}
