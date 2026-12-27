import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import type { Article, Book } from '../types';

interface SearchModalProps {
  open: boolean;
  articles: Article[];
  books: Book[];
  onClose: () => void;
  onSelectArticle: (slug: string) => void;
  onSelectBook: (slug: string) => void;
}

export function SearchModal({
  open,
  articles,
  books,
  onClose,
  onSelectArticle,
  onSelectBook,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const publishedArticles = articles.filter((a) => a.status === 'published');
    const publishedBooks = books.filter((b) => b.status === 'published');

    if (!q) {
      return {
        articles: publishedArticles.slice(0, 4),
        books: publishedBooks.slice(0, 3),
      };
    }

    return {
      articles: publishedArticles
        .filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.excerpt.toLowerCase().includes(q) ||
            a.category.toLowerCase().includes(q) ||
            a.author.toLowerCase().includes(q) ||
            (a.keywords || []).some((k) => k.toLowerCase().includes(q))
        )
        .slice(0, 6),
      books: publishedBooks
        .filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.author.toLowerCase().includes(q) ||
            b.summary.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [query, articles, books]);

  if (!open) return null;

  const totalCount = results.articles.length + results.books.length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1A1F2C]/45 dark:bg-black/70 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="البحث الذكي"
        className="w-full max-w-2xl bg-[#FAF9F6] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
          <Search className="w-5 h-5 text-[#6B707B] shrink-0" strokeWidth={1.75} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن مقال، كاتب، موضوع، أو كتاب..."
            className="w-full bg-transparent text-base text-[#1A1F2C] dark:text-[#F4F1EA] placeholder:text-[#8E897F] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق البحث"
            className="w-9 h-9 flex items-center justify-center text-[#6B707B] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto px-5 py-5 space-y-6">
          {totalCount === 0 ? (
            <p className="py-10 text-center text-sm text-[#6B707B] dark:text-[#989388]">
              لا توجد نتائج مطابقة لعبارة «{query}». جرّب البحث بكلمة أخرى مثل الذكاء الاصطناعي، الأدب، أو ابن خلدون.
            </p>
          ) : (
            <>
              {results.articles.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#6B707B] dark:text-[#989388] mb-3">
                    {query.trim() ? 'المقالات المطابقة' : 'مقالات مختارة'}
                  </h3>
                  <div className="divide-y divide-[#ECE8DF] dark:divide-[#2B2A28]">
                    {results.articles.map((article) => (
                      <button
                        key={article.id}
                        type="button"
                        onClick={() => {
                          onSelectArticle(article.slug);
                          onClose();
                        }}
                        className="w-full py-3.5 text-right flex items-center justify-between gap-4 group cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-1">
                            {article.category} · {article.author}
                          </p>
                          <p className="text-sm sm:text-base font-medium text-[#1A1F2C] dark:text-[#F4F1EA] group-hover:text-[#B8860B] dark:group-hover:text-[#D4A536] transition-colors truncate">
                            {article.title}
                          </p>
                        </div>
                        <ArrowLeft className="w-4 h-4 text-[#8E897F] shrink-0 group-hover:-translate-x-1 transition-transform" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.books.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-[#6B707B] dark:text-[#989388] mb-3">
                    {query.trim() ? 'الكتب المطابقة' : 'من مكتبة الكتب'}
                  </h3>
                  <div className="divide-y divide-[#ECE8DF] dark:divide-[#2B2A28]">
                    {results.books.map((book) => (
                      <button
                        key={book.id}
                        type="button"
                        onClick={() => {
                          onSelectBook(book.slug);
                          onClose();
                        }}
                        className="w-full py-3.5 text-right flex items-center justify-between gap-4 group cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-1">
                            كتاب · {book.author} · {book.year}
                          </p>
                          <p className="text-sm sm:text-base font-medium text-[#1A1F2C] dark:text-[#F4F1EA] group-hover:text-[#B8860B] dark:group-hover:text-[#D4A536] transition-colors truncate">
                            {book.title}
                          </p>
                        </div>
                        <ArrowLeft className="w-4 h-4 text-[#8E897F] shrink-0 group-hover:-translate-x-1 transition-transform" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
