import { useState } from 'react';
import type { Article } from '../types';

interface EditorialVisualProps {
  article: Article;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function EditorialVisual({
  article,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: EditorialVisualProps) {
  const [failed, setFailed] = useState(false);

  if (article.coverImage && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#EAE6DE] dark:bg-[#1E1E22] ${aspectClass} ${className}`}>
        <img
          src={article.coverImage}
          alt={article.title}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Museum-grade custom geometric archival illustration fallback for secondary slots
  const variant = article.coverVariant;
  if (variant === 'arch-emerald') {
    return (
      <div className={`relative overflow-hidden bg-[#173026] text-[#F4F1EA] flex items-center justify-center ${aspectClass} ${className}`}>
        <svg viewBox="0 0 400 300" className="w-full h-full opacity-90" aria-hidden="true">
          <defs>
            <linearGradient id={`em-${article.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1B4332" />
              <stop offset="100%" stopColor="#0E1F18" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#em-${article.id})`} />
          <circle cx="200" cy="150" r="96" fill="none" stroke="#B8860B" strokeOpacity="0.45" strokeWidth="1" />
          <circle cx="200" cy="150" r="68" fill="none" stroke="#F4F1EA" strokeOpacity="0.22" strokeWidth="0.75" />
          <path d="M150 230 V135 A50 50 0 0 1 250 135 V230" fill="none" stroke="#D4A536" strokeOpacity="0.65" strokeWidth="1.2" />
          <line x1="120" y1="230" x2="280" y2="230" stroke="#D4A536" strokeOpacity="0.4" strokeWidth="1" />
        </svg>
        <span className="absolute bottom-4 right-5 text-xs tracking-wide text-[#E6E2D8]/80 font-heading">
          {article.category}
        </span>
      </div>
    );
  }

  if (variant === 'arch-ivory') {
    return (
      <div className={`relative overflow-hidden bg-[#EFECE4] dark:bg-[#232220] text-[#1A1F2C] dark:text-[#F4F1EA] flex items-center justify-center ${aspectClass} ${className}`}>
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="currentColor" fillOpacity="0.02" />
          <rect x="65" y="45" width="270" height="210" fill="none" stroke="#B8860B" strokeOpacity="0.4" strokeWidth="1" />
          <line x1="200" y1="45" x2="200" y2="255" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.75" />
          <circle cx="200" cy="150" r="54" fill="none" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1" />
          <circle cx="200" cy="150" r="22" fill="#B8860B" fillOpacity="0.18" />
        </svg>
        <span className="absolute bottom-4 right-5 text-xs tracking-wide text-[#4A4E59] dark:text-[#C8C4BA] font-heading">
          {article.category}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#1A1F2C] text-[#F4F1EA] flex items-center justify-center ${aspectClass} ${className}`}>
      <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={`dk-${article.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#23293A" />
            <stop offset="100%" stopColor="#12151E" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#dk-${article.id})`} />
        <ellipse cx="200" cy="150" rx="115" ry="62" fill="none" stroke="#D4A536" strokeOpacity="0.35" strokeWidth="1" />
        <ellipse cx="200" cy="150" rx="115" ry="62" transform="rotate(35 200 150)" fill="none" stroke="#F4F1EA" strokeOpacity="0.14" strokeWidth="0.8" />
        <ellipse cx="200" cy="150" rx="115" ry="62" transform="rotate(-35 200 150)" fill="none" stroke="#F4F1EA" strokeOpacity="0.14" strokeWidth="0.8" />
        <circle cx="200" cy="150" r="6" fill="#D4A536" fillOpacity="0.85" />
      </svg>
      <span className="absolute bottom-4 right-5 text-xs tracking-wide text-[#C8C4BA] font-heading">
        {article.category}
      </span>
    </div>
  );
}
