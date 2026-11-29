import React from 'react';
import { ArticleType } from '../types/game';
import { getArticleStyle } from '../utils/articleTheme';

interface ArticleBadgeProps {
  article: ArticleType;
  size?: 'sm' | 'md' | 'lg';
  showStarNote?: boolean;
}

export const ArticleBadge: React.FC<ArticleBadgeProps> = ({
  article,
  size = 'md',
  showStarNote = false,
}) => {
  const style = getArticleStyle(article);
  const sizeClasses =
    size === 'lg'
      ? 'text-2xl px-4 py-1.5 rounded-2xl'
      : size === 'sm'
      ? 'text-xs px-2 py-0.5 rounded-lg'
      : 'text-base px-3 py-1 rounded-xl';

  return (
    <span
      className={`inline-flex items-center gap-1 font-extrabold text-white tracking-wide shadow-sm ${sizeClasses}`}
      style={{ backgroundColor: style.bgPill }}
    >
      <span>{article === 'die*' ? 'die' : article}</span>
      {article === 'die*' && (
        <span className="text-amber-200 text-[0.85em]" title="Mehrzahl (Sternchen)">
          *{showStarNote ? ' (viele!)' : ''}
        </span>
      )}
    </span>
  );
};
