import { useState } from 'react';
import { ArrowRight, BookOpen, Check, Copy, Download, Star } from 'lucide-react';
import type { Book } from '../types';
import { BookCover3D } from '../components/BookCover3D';
import { EditorialProse } from '../components/EditorialProse';

interface BookDetailsPageProps {
  book: Book;
  relatedBooks: Book[];
  onSelectBook: (slug: string) => void;
  onBack: () => void;
}

export function BookDetailsPage({
  book,
  relatedBooks,
  onSelectBook,
  onBack,
}: BookDetailsPageProps) {
  const [copiedQuote, setCopiedQuote] = useState<number | null>(null);
  const [showExcerpt, setShowExcerpt] = useState(false);

  const handleCopyQuote = async (quote: string, index: number) => {
    try {
      await navigator.clipboard.writeText(`«${quote}» — ${book.author} (${book.title})`);
      setCopiedQuote(index);
      window.setTimeout(() => setCopiedQuote(null), 2000);
    } catch {
      setCopiedQuote(null);
    }
  };

  const handleDownloadCard = () => {
    const textContent = [
      `بطاقة قراءة كتاب: ${book.title}`,
      `المؤلف: ${book.author}`,
      `سنة النشر: ${book.year}`,
      `عدد الصفحات: ${book.pages}`,
      `التصنيف: ${book.category}`,
      book.isbn ? `ISBN: ${book.isbn}` : '',
      '',
      'نبذة:',
      book.summary,
      '',
      book.excerptText ? `مقتطف تعريفي:\n${book.excerptText}` : '',
      '',
      book.quotes && book.quotes.length > 0
        ? `مختارات من الاقتباسات:\n${book.quotes.map((q) => `- «${q}»`).join('\n')}`
        : '',
      '',
      '---',
      'صادر عن منصة مِداد للمقالات والكتب (مقتطف تعريفي آمن يحترم حقوق الملكية الفكرية).',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.slug}-midad-reading-card.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-[#6B707B] dark:text-[#989388] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] mb-10 transition-colors cursor-pointer"
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة إلى مكتبة الكتب</span>
      </button>

      {/* Book Hero Split */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 pb-14 border-b border-[#E6E2D8] dark:border-[#2E2D2A] items-start">
        <div className="md:col-span-4 flex justify-center md:justify-start">
          <BookCover3D book={book} size="lg" />
        </div>

        <div className="md:col-span-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B707B] dark:text-[#989388]">
            <span className="text-[#B8860B] dark:text-[#D4A536] font-medium">{book.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums text-[#B8860B] dark:text-[#D4A536] font-medium">
              <Star className="w-3.5 h-3.5 fill-current" />
              {book.rating.toFixed(1)} / 5
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
            {book.title}
          </h1>

          <p className="text-base sm:text-lg font-editorial leading-[1.85] text-[#4A4E59] dark:text-[#C8C4BA]">
            {book.summary}
          </p>

          {/* Accession Metadata Definition List */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-t border-b border-[#E6E2D8] dark:border-[#2E2D2A] text-sm">
            <div>
              <dt className="text-xs text-[#6B707B] dark:text-[#989388] mb-1">المؤلف</dt>
              <dd className="font-semibold text-[#1A1F2C] dark:text-[#F4F1EA]">{book.author}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B707B] dark:text-[#989388] mb-1">سنة النشر</dt>
              <dd className="font-semibold tabular-nums text-[#1A1F2C] dark:text-[#F4F1EA]">{book.year}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B707B] dark:text-[#989388] mb-1">عدد الصفحات</dt>
              <dd className="font-semibold tabular-nums text-[#1A1F2C] dark:text-[#F4F1EA]">{book.pages}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B707B] dark:text-[#989388] mb-1">الرقم المعياري</dt>
              <dd className="font-medium tabular-nums text-xs text-[#1A1F2C] dark:text-[#F4F1EA]" dir="ltr">
                {book.isbn || '—'}
              </dd>
            </div>
          </dl>

          {/* Safe Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowExcerpt((prev) => !prev)}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] transition-colors rounded-sm cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>{showExcerpt ? 'إخفاء المقتطف التعريفي' : 'قراءة المقتطف الآمن'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCard}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] transition-colors rounded-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>تحميل بطاقة القراءة (TXT)</span>
            </button>
          </div>
          <p className="text-[11px] text-[#6B707B] dark:text-[#989388]">
            تحترم مِداد حقوق الملكية الفكرية: تتضمن هذه الصفحة مراجعة تحريرية أصلية وبطاقة قراءة تعريفية فقط ولا تستضيف نسخاً مقرصنة.
          </p>
        </div>
      </div>

      {/* Safe Excerpt Box */}
      {showExcerpt && book.excerptText && (
        <section className="my-10 p-6 sm:p-8 bg-[#F4F1EA] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A]">
          <h2 className="text-base font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-4">
            بطاقة قراءة ومقتطف تعريفي
          </h2>
          <pre className="whitespace-pre-wrap font-editorial text-base leading-[1.95] text-[#2B2E38] dark:text-[#D8D4CB]">
            {book.excerptText}
          </pre>
        </section>
      )}

      {/* Full Critical Review + Quotes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-12">
        <div className="lg:col-span-8 max-w-[68ch]">
          <h2 className="text-2xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-6">
            المراجعة التحريرية الكاملة
          </h2>
          <EditorialProse content={book.review} fontSize={18} />
        </div>

        <aside className="lg:col-span-4 space-y-6">
          {book.quotes && book.quotes.length > 0 && (
            <div className="border-t border-[#E6E2D8] dark:border-[#2E2D2A] pt-6">
              <h3 className="text-base font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-5">
                اقتباسات مختارة
              </h3>
              <div className="space-y-6">
                {book.quotes.map((quote, idx) => (
                  <div key={idx} className="pb-5 border-b border-[#ECE8DF] dark:border-[#262523] last:border-none">
                    <p className="font-editorial text-base leading-relaxed text-[#23262F] dark:text-[#DDD9D0] mb-3">
                      «{quote}»
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopyQuote(quote, idx)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#6B707B] dark:text-[#989388] hover:text-[#B8860B] dark:hover:text-[#D4A536] cursor-pointer"
                    >
                      {copiedQuote === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedQuote === idx ? 'تم نسخ الاقتباس' : 'نسخ الاقتباس'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* More Books */}
      {relatedBooks.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#E6E2D8] dark:border-[#2E2D2A]">
          <h2 className="text-2xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-10">
            كتب أخرى قد تهمّك
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedBooks.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectBook(item.slug)}
                className="group text-right flex flex-col cursor-pointer"
              >
                <div className="mb-4">
                  <BookCover3D book={item} />
                </div>
                <h3 className="text-base font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] group-hover:text-[#B8860B] dark:group-hover:text-[#D4A536] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-[#6B707B] dark:text-[#989388] mt-1">{item.author}</p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
