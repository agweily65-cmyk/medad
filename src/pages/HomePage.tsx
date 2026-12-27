import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Star } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CATEGORIES, type Article, type Book, type Category, type SiteSettings } from '../types';
import { EditorialVisual } from '../components/EditorialVisual';
import { BookCover3D } from '../components/BookCover3D';
import { AdSlot } from '../components/AdSlot';
import { db, formatArabicDate, handleFirestoreError, OperationType } from '../lib/firebase';

interface HomePageProps {
  articles: Article[];
  books: Book[];
  settings: SiteSettings;
  onSelectArticle: (slug: string) => void;
  onSelectBook: (slug: string) => void;
  onViewAllArticles: (category?: Category | 'الكل') => void;
  onViewAllBooks: () => void;
}

export function HomePage({
  articles,
  books,
  settings,
  onSelectArticle,
  onSelectBook,
  onViewAllArticles,
  onViewAllBooks,
}: HomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | 'الكل'>('الكل');
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subError, setSubError] = useState('');

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === 'published'),
    [articles]
  );

  const publishedBooks = useMemo(
    () => books.filter((b) => b.status === 'published'),
    [books]
  );

  const featuredArticle = useMemo(
    () => publishedArticles.find((a) => a.featured) || publishedArticles[0],
    [publishedArticles]
  );

  const filteredArticles = useMemo(() => {
    const rest = publishedArticles.filter((a) => a.id !== featuredArticle?.id);
    if (selectedCategory === 'الكل') return rest.slice(0, 6);
    return publishedArticles.filter((a) => a.category === selectedCategory).slice(0, 6);
  }, [publishedArticles, featuredArticle, selectedCategory]);

  const mostRead = useMemo(
    () => [...publishedArticles].sort((a, b) => b.views - a.views).slice(0, 5),
    [publishedArticles]
  );

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setSubStatus('error');
      setSubError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }

    setSubStatus('loading');
    setSubError('');
    const subId = `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    try {
      await setDoc(doc(db, 'newsletter', subId), {
        email: cleaned,
        displayDate: formatArabicDate(),
        createdAt: serverTimestamp(),
      });
      setSubStatus('success');
      setEmail('');
    } catch (err) {
      setSubStatus('error');
      setSubError('تعذّر إتمام الاشتراك حالياً. يرجى المحاولة لاحقاً.');
      try {
        handleFirestoreError(err, OperationType.CREATE, `newsletter/${subId}`);
      } catch {
        // Error already logged cleanly
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8">
      {/* 1. Lead Hero Editorial Section */}
      {featuredArticle && (
        <section className="py-10 sm:py-16 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6 order-2 lg:order-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6B707B] dark:text-[#989388]">
                <span className="text-[#B8860B] dark:text-[#D4A536]">{featuredArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span>مقال رئيسي</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{featuredArticle.readTime} دقائق قراءة</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold font-heading leading-[1.3] text-[#1A1F2C] dark:text-[#F4F1EA] editorial-balance">
                {featuredArticle.title}
              </h1>

              <p className="text-base sm:text-lg font-editorial leading-[1.85] text-[#4A4E59] dark:text-[#C8C4BA]">
                {featuredArticle.excerpt}
              </p>

              <div className="text-xs text-[#6B707B] dark:text-[#989388] flex items-center gap-2">
                <span className="text-[#1A1F2C] dark:text-[#F4F1EA] font-medium">{featuredArticle.author}</span>
                <span aria-hidden="true">·</span>
                <span>{featuredArticle.publishedAt}</span>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onSelectArticle(featuredArticle.slug)}
                  className="inline-flex items-center gap-2.5 px-7 py-3 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] dark:hover:text-[#121212] transition-colors rounded-sm cursor-pointer"
                >
                  <span>اقرأ المقال كاملاً</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2">
              <button
                type="button"
                onClick={() => onSelectArticle(featuredArticle.slug)}
                className="w-full h-full block group cursor-pointer text-right"
              >
                <EditorialVisual
                  article={featuredArticle}
                  aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[260px]"
                  priority
                />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 2. Latest Articles with Category Filter Tabs */}
      <section className="py-16 sm:py-20 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
              أحدث المقالات المختارة
            </h2>
            <p className="mt-2 text-sm text-[#6B707B] dark:text-[#989388]">
              نصوص تحليلية معمقة تُنشر وفق سياسة تحريرية مستقلة.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onViewAllArticles(selectedCategory)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1A1F2C] dark:text-[#F4F1EA] hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>تصفح الأرشيف الكامل ({publishedArticles.length})</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="تصفية المقالات حسب التصنيف"
          className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#ECE8DF] dark:border-[#262523]"
        >
          {(['الكل', ...CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-sm font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filteredArticles.map((article) => (
            <article key={article.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onSelectArticle(article.slug)}
                className="text-right flex flex-col h-full cursor-pointer"
              >
                <EditorialVisual article={article} aspectClass="aspect-[4/3]" className="mb-5" />
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B707B] dark:text-[#989388] mb-2.5">
                  <span className="text-[#B8860B] dark:text-[#D4A536] font-medium">{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{article.readTime} دقائق</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.publishedAt}</span>
                </div>
                <h3 className="text-lg font-bold font-heading leading-snug text-[#1A1F2C] dark:text-[#F4F1EA] group-hover:text-[#B8860B] dark:group-hover:text-[#D4A536] transition-colors editorial-balance mb-2.5">
                  {article.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#4A4E59] dark:text-[#B8B3A8] line-clamp-3 mb-4">
                  {article.excerpt}
                </p>
                <div className="mt-auto pt-3 border-t border-[#ECE8DF] dark:border-[#262523] w-full flex items-center justify-between text-xs text-[#6B707B] dark:text-[#989388]">
                  <span>{article.author}</span>
                  <span className="tabular-nums">{article.views.toLocaleString('ar-EG')} قراءة</span>
                </div>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Non-intrusive AdSense Slot (auto-hidden without real ca-pub ID) */}
      {settings.adsenseEnabled && /^ca-pub-\d{10,}$/i.test((settings.adsenseClientId || '').trim()) && (
        <div className="py-10 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
          <AdSlot
            enabled={settings.adsenseEnabled}
            clientId={settings.adsenseClientId}
          />
        </div>
      )}

      {/* 3. Book Library & Reviews Section (3D Hardcovers) */}
      <section className="py-16 sm:py-20 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
              مكتبة الكتب والمراجعات
            </h2>
            <p className="mt-2 text-sm text-[#6B707B] dark:text-[#989388]">
              اختيارات قرائية موثقة مع مراجعات نقدية واقتباسات ومقتطفات آمنة للقراءة.
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAllBooks}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1A1F2C] dark:text-[#F4F1EA] hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>زيارة المكتبة كاملة ({publishedBooks.length})</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {publishedBooks.slice(0, 4).map((book) => (
            <div key={book.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onSelectBook(book.slug)}
                className="mb-5 cursor-pointer"
                aria-label={`عرض مراجعة كتاب ${book.title}`}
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
              <h3 className="text-lg font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-1">
                {book.title}
              </h3>
              <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-3">{book.author}</p>
              <p className="text-sm text-[#4A4E59] dark:text-[#B8B3A8] leading-relaxed line-clamp-2 mb-4">
                {book.summary}
              </p>
              <button
                type="button"
                onClick={() => onSelectBook(book.slug)}
                className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-[#1A1F2C] dark:text-[#F4F1EA] hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer"
              >
                <span>قراءة المراجعة</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Most Read & Newsletter */}
      <section className="py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Most Read Ranked Editorial List */}
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-8">
              الأكثر قراءة هذا الشهر
            </h2>
            <div className="divide-y divide-[#E6E2D8] dark:divide-[#2E2D2A]">
              {mostRead.map((article, idx) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => onSelectArticle(article.slug)}
                  className="w-full py-5 text-right flex items-start gap-5 group cursor-pointer"
                >
                  <span className="text-2xl font-editorial font-bold tabular-nums text-[#B8860B] dark:text-[#D4A536] leading-none pt-1 shrink-0 w-8">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-1.5">
                      {article.category} · {article.author} ·{' '}
                      <span className="tabular-nums">{article.views.toLocaleString('ar-EG')} قراءة</span>
                    </p>
                    <h3 className="text-base sm:text-lg font-bold font-heading leading-snug text-[#1A1F2C] dark:text-[#F4F1EA] group-hover:text-[#B8860B] dark:group-hover:text-[#D4A536] transition-colors">
                      {article.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Newsletter Subscription Box */}
          <div className="lg:col-span-5 bg-[#F2EFE9] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] p-8 sm:p-10">
            <p className="text-xs font-medium text-[#B8860B] dark:text-[#D4A536] mb-3">
              النشرة الأسبوعية
            </p>
            <h2 className="text-2xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] leading-snug mb-3">
              رسالة فكرية هادئة كل يوم أحد
            </h2>
            <p className="text-sm font-editorial leading-relaxed text-[#4A4E59] dark:text-[#C8C4BA] mb-6">
              نختصر لك في بريد أسبوعي واحد أبرز المقالات، ومراجعة كتاب جديد، واقتباسات مختارة بعيداً عن الضجيج.
            </p>

            {subStatus === 'success' ? (
              <div className="flex items-start gap-3 p-4 bg-[#FAF9F6] dark:bg-[#121212] border border-[#1B4332]/30 dark:border-[#2D6A4F]/50 text-sm text-[#1B4332] dark:text-[#9FD5B9]">
                <Check className="w-5 h-5 shrink-0 mt-0.5" />
                <span>تم تسجيل بريدك الإلكتروني بنجاح في نشرة مِداد الأسبوعية. أهلاً بك معنا.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-3" noValidate>
                <label htmlFor="newsletter-email" className="sr-only">
                  البريد الإلكتروني
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] text-[#1A1F2C] dark:text-[#F4F1EA] placeholder:text-[#8E897F] focus:outline-none focus:border-[#B8860B] text-left rounded-sm"
                />
                {subStatus === 'error' && (
                  <p className="text-xs text-[#9A3412] dark:text-[#F29E79]">{subError}</p>
                )}
                <button
                  type="submit"
                  disabled={subStatus === 'loading'}
                  className="w-full py-3 px-5 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] transition-colors disabled:opacity-60 rounded-sm cursor-pointer"
                >
                  {subStatus === 'loading' ? 'جارٍ التسجيل...' : 'اشترك في النشرة'}
                </button>
                <p className="text-[11px] text-[#6B707B] dark:text-[#989388] pt-1">
                  نحترم خصوصيتك ولا نشارك بريدك مع أي جهة أخرى.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
