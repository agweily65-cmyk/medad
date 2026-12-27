import { useState } from 'react';
import type { Book } from '../types';

interface BookCover3DProps {
  book: Book;
  size?: 'sm' | 'md' | 'lg';
}

const CLOTH_PALETTES: Record<Book['coverTheme'], { bg: string; text: string; accent: string; sub: string }> = {
  philosophy: { bg: 'bg-[#171C26]', text: 'text-[#F6F2E9]', accent: 'border-[#D4A536]/50', sub: 'text-[#C8C2B4]' },
  architecture: { bg: 'bg-[#F0ECE2]', text: 'text-[#1A1F2C]', accent: 'border-[#1B4332]/40', sub: 'text-[#4A4E59]' },
  midnight: { bg: 'bg-[#1A2233]', text: 'text-[#F4F1EA]', accent: 'border-[#D4A536]/60', sub: 'text-[#BCC3D1]' },
  emerald: { bg: 'bg-[#173327]', text: 'text-[#F4F1EA]', accent: 'border-[#D4A536]/55', sub: 'text-[#BDD1C7]' },
  alabaster: { bg: 'bg-[#ECE7DC]', text: 'text-[#1C1917]', accent: 'border-[#9A6B0A]/45', sub: 'text-[#57534E]' },
  burgundy: { bg: 'bg-[#3D1C22]', text: 'text-[#F6F0E8]', accent: 'border-[#D4A536]/55', sub: 'text-[#D8C5C1]' },
  slate: { bg: 'bg-[#262B34]', text: 'text-[#F4F1EA]', accent: 'border-[#D4A536]/45', sub: 'text-[#BFC5CF]' },
  bronze: { bg: 'bg-[#3A2C1D]', text: 'text-[#F7F2E8]', accent: 'border-[#D4A536]/60', sub: 'text-[#D8CCB8]' },
};

export function BookCover3D({ book, size = 'md' }: BookCover3DProps) {
  const [failed, setFailed] = useState(false);
  const palette = CLOTH_PALETTES[book.coverTheme] || CLOTH_PALETTES.midnight;

  const sizeClasses =
    size === 'lg'
      ? 'w-56 sm:w-64 aspect-[3/4]'
      : size === 'sm'
      ? 'w-28 aspect-[3/4]'
      : 'w-full max-w-[205px] aspect-[3/4]';

  const hasImage = Boolean(book.coverImage) && !failed;

  return (
    <div className="book-stage inline-block w-full flex justify-center py-2">
      <div className={`book-cover-3d ${sizeClasses} rounded-[2px] overflow-hidden relative ${palette.bg}`}>
        {/* Paper edge on left side for RTL Arabic books */}
        <div className="book-page-edge absolute top-[3px] bottom-[3px] left-0 w-[5px] z-20 opacity-85" />

        {hasImage ? (
          <>
            <img
              src={book.coverImage}
              alt={`غلاف كتاب ${book.title}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setFailed(true)}
              className="w-full h-full object-cover"
            />
            <div
              className={`absolute inset-0 ${
                book.coverTheme === 'architecture'
                  ? 'bg-gradient-to-t from-[#FAF8F3]/95 via-[#FAF8F3]/25 to-[#FAF8F3]/80'
                  : 'bg-gradient-to-t from-[#0D1017]/90 via-[#0D1017]/20 to-[#0D1017]/75'
              }`}
            />
          </>
        ) : (
          <div className="absolute inset-0 opacity-20 pointer-events-none" aria-hidden="true">
            <svg viewBox="0 0 200 266" className="w-full h-full">
              <circle cx="100" cy="133" r="68" fill="none" stroke="#D4A536" strokeWidth="0.8" />
              <circle cx="100" cy="133" r="46" fill="none" stroke="#D4A536" strokeWidth="0.5" strokeDasharray="3 4" />
            </svg>
          </div>
        )}

        {/* Spine sheen on right side for RTL hardcover book */}
        <div className="book-spine-sheen absolute inset-0 z-10 pointer-events-none" />

        {/* Gold-foil embossed inner border and typography */}
        <div className="relative z-10 h-full p-4 pl-5 flex flex-col justify-between text-right">
          <div className={`border-t border-b ${palette.accent} py-1.5 flex items-center justify-between`}>
            <span className={`text-[10px] font-heading ${palette.sub} truncate`}>
              {book.category}
            </span>
            <span className={`text-[10px] tabular-nums ${palette.sub}`}>
              {book.year}
            </span>
          </div>

          <div className="my-auto py-3">
            <h4
              className={`font-editorial font-bold leading-snug editorial-balance ${palette.text} ${
                size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-xs' : 'text-lg'
              }`}
            >
              {book.title}
            </h4>
          </div>

          <div className={`border-t ${palette.accent} pt-2`}>
            <p className={`text-[11px] font-heading truncate ${palette.sub}`}>
              {book.author}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
