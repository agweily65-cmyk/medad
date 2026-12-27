import { useMemo, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { CATEGORIES, type Book, type Category } from '../types';
import { BookCover3D } from '../components/BookCover3D';

interface BooksPageProps {
  books: Book[];
  onSelectBook: (slug: string) => void;
}

export function BooksPage({ books, onSelectBook }: BooksPageProps) {
  const [category, setCategory] = useState<Category | 'الكل'>('الكل');

  const filtered = useMemo(() => {
    return books
      .filter((b) => b.status === 'published')
      .filter((b) => (category === 'الكل' ? true : b.category === category));
  }, [books, category]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <header className="max-w-2xl mb-12">
        <p className="text-xs font-medium text-[#B8860B] dark:text-[#D4A536] mb-3">
          مكتبة مِداد
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-4">
          الكتب المختارة والمراجعات النقدية
        </h1>
        <p className="text-base font-editorial text-[#4A4E59] dark:text-[#C8C4BA] leading-relaxed">
          مراجعات تحريرية شاملة لكتب كلاسيكية ومعاصرة مرفقة بأبرز الاقتباسات وبطاقات قراءة آمنة وموثّقة تحترم حقوق المؤلفين والناشرين.
        </p>
      </header>

      <div className="flex items-center gap-2 overflow-x-auto pb-6 mb-12 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
        {(['الكل', ...CATEGORIES] as const).map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 text-sm font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212]'
                  : 'text-[#4A4E59] dark:text-[#B8B3A8] hover:bg-[#EFECE4] dark:hover:bg-[#222226]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-14">
        {filtered.map((book) => (
          <div key={book.id} className="group flex flex-col">
            <button
              type="button"
              onClick={() => onSelectBook(book.slug)}
              className="mb-5 cursor-pointer"
              aria-label={`عرض تفاصيل كتاب ${book.title}`}
            >
              <BookCover3D book={book} />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#6B707B] dark:text-[#989388] mb-1.5">
              <span>{book.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-[#B8860B] dark:text-[#D4A536] font-medium">
                <Star className="w-3 h-3 fill-current" />
                {book.rating.toFixed(1)}
              </span>
            </div>
            <h2 className="text-lg font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-1">
              {book.title}
            </h2>
            <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-3">
              {book.author} · <span className="tabular-nums">{book.year}</span> ·{' '}
              <span className="tabular-nums">{book.pages} صفحة</span>
            </p>
            <p className="text-sm text-[#4A4E59] dark:text-[#B8B3A8] leading-relaxed line-clamp-3 mb-4">
              {book.summary}
            </p>
            <button
              type="button"
              onClick={() => onSelectBook(book.slug)}
              className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-[#1A1F2C] dark:text-[#F4F1EA] hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer"
            >
              <span>قراءة المراجعة والبطاقة</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
