import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { CATEGORIES, type Article, type Category } from '../types';
import { EditorialVisual } from '../components/EditorialVisual';

interface ArticlesPageProps {
  articles: Article[];
  initialCategory?: Category | 'الكل';
  onSelectArticle: (slug: string) => void;
}

export function ArticlesPage({
  articles,
  initialCategory = 'الكل',
  onSelectArticle,
}: ArticlesPageProps) {
  const [category, setCategory] = useState<Category | 'الكل'>(initialCategory);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'views'>('latest');
  const [visibleCount, setVisibleCount] = useState(12);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = articles
      .filter((a) => a.status === 'published')
      .filter((a) => (category === 'الكل' ? true : a.category === category))
      .filter((a) => {
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.author.toLowerCase().includes(q) ||
          (a.keywords || []).some((k) => k.toLowerCase().includes(q))
        );
      });

    if (sortBy === 'views') {
      return [...list].sort((a, b) => b.views - a.views);
    }
    return list;
  }, [articles, category, search, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <header className="max-w-2xl mb-12">
        <p className="text-xs font-medium text-[#B8860B] dark:text-[#D4A536] mb-3">
          أرشيف المقالات
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-4">
          جميع المقالات التحليلية والفكرية
        </h1>
        <p className="text-base font-editorial text-[#4A4E59] dark:text-[#C8C4BA] leading-relaxed">
          استكشف مكتبة المقالات المصنّفة في التقنية والذكاء الاصطناعي، وتطوير الذات، وريادة الأعمال، والأدب والثقافة، والتاريخ.
        </p>
      </header>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-10 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['الكل', ...CATEGORIES] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setVisibleCount(12);
                }}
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

        <div className="flex items-center gap-3 shrink-0">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#6B707B] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(12);
              }}
              placeholder="ابحث داخل المقالات..."
              className="w-full pr-9 pl-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] focus:outline-none focus:border-[#B8860B] rounded-sm"
            />
          </div>
          <select
            aria-label="ترتيب المقالات"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'latest' | 'views')}
            className="px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] focus:outline-none focus:border-[#B8860B] rounded-sm cursor-pointer"
          >
            <option value="latest">الأحدث نشراً</option>
            <option value="views">الأكثر قراءة</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center text-[#6B707B] dark:text-[#989388] space-y-3">
          <p className="text-base">لم نجد مقالات تطابق معايير البحث الحالية.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('الكل');
              setSearch('');
            }}
            className="text-sm underline underline-offset-4 text-[#1A1F2C] dark:text-[#F4F1EA] cursor-pointer"
          >
            إعادة تعيين الفلاتر
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filtered.slice(0, visibleCount).map((article) => (
              <article key={article.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectArticle(article.slug)}
                  className="text-right flex flex-col h-full cursor-pointer"
                >
                  <EditorialVisual article={article} aspectClass="aspect-[4/3]" className="mb-5" />
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B707B] dark:text-[#989388] mb-2">
                    <span className="text-[#B8860B] dark:text-[#D4A536] font-medium">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{article.readTime} دقائق</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedAt}</span>
                  </div>
                  <h2 className="text-lg font-bold font-heading leading-snug text-[#1A1F2C] dark:text-[#F4F1EA] group-hover:text-[#B8860B] dark:group-hover:text-[#D4A536] transition-colors editorial-balance mb-2.5">
                    {article.title}
                  </h2>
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

          {visibleCount < filtered.length && (
            <div className="mt-14 text-center space-y-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="px-8 py-3 text-sm font-medium border border-[#1A1F2C] dark:border-[#F4F1EA] text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#1A1F2C] hover:text-[#FAF9F6] dark:hover:bg-[#F4F1EA] dark:hover:text-[#121212] transition-colors rounded-sm cursor-pointer"
              >
                عرض المزيد من المقالات ({filtered.length - visibleCount} متبقية)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
