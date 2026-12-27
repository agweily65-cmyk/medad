import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, type Article, type Book, type Category } from '../../types';
import { formatArabicDate, sanitizeId } from '../../lib/firebase';

interface ArticleFormProps {
  initial?: Article | null;
  onCancel: () => void;
  onSave: (article: Article) => Promise<void>;
}

export function ArticleEditorForm({ initial, onCancel, onSave }: ArticleFormProps) {
  const [title, setTitle] = useState(initial?.title || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [excerpt, setExcerpt] = useState(initial?.excerpt || '');
  const [category, setCategory] = useState<Category>(initial?.category || CATEGORIES[0]);
  const [author, setAuthor] = useState(initial?.author || '');
  const [authorRole, setAuthorRole] = useState(initial?.authorRole || '');
  const [readTime, setReadTime] = useState(initial?.readTime || 6);
  const [status, setStatus] = useState<'published' | 'draft'>(initial?.status || 'published');
  const [featured, setFeatured] = useState(initial?.featured || false);
  const [coverVariant, setCoverVariant] = useState<Article['coverVariant']>(
    initial?.coverVariant || 'arch-dark'
  );
  const [coverImage, setCoverImage] = useState(initial?.coverImage || '');
  const [keywordsText, setKeywordsText] = useState((initial?.keywords || []).join(', '));
  const [content, setContent] = useState(initial?.content || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanSlug = sanitizeId(slug || `article-${Date.now()}`);
    if (title.trim().length < 4) return setError('العنوان يجب أن لا يقل عن ٤ أحرف.');
    if (excerpt.trim().length < 10) return setError('الملخص يجب أن لا يقل عن ١٠ أحرف.');
    if (content.trim().length < 20) return setError('محتوى المقال يجب أن لا يقل عن ٢٠ حرفاً.');
    if (author.trim().length < 2) return setError('يرجى إدخال اسم الكاتب.');

    setSaving(true);
    setError('');
    try {
      const today = formatArabicDate();
      const keywords = keywordsText
        .split(/[,،]/)
        .map((k) => k.trim().slice(0, 50))
        .filter(Boolean)
        .slice(0, 8);

      const payload: Article = {
        id: initial?.id || cleanSlug,
        title: title.trim().slice(0, 180),
        slug: cleanSlug,
        excerpt: excerpt.trim().slice(0, 500),
        content: content.trim().slice(0, 60000),
        category,
        author: author.trim().slice(0, 100),
        authorRole: authorRole.trim().slice(0, 120) || 'كاتب في مِداد',
        publishedAt: initial?.publishedAt || today,
        updatedAt: today,
        readTime: Math.min(120, Math.max(1, Number(readTime) || 5)),
        views: initial?.views ?? 0,
        featured,
        status,
        coverVariant,
        coverImage: coverImage.trim().slice(0, 400),
        keywords,
      };
      await onSave(payload);
    } catch {
      setError('تعذّر حفظ المقال في قاعدة البيانات. تحقق من صلاحيات الحساب.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
        <h3 className="text-lg font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
          {initial ? 'تعديل المقال' : 'إضافة مقال جديد'}
        </h3>
        <button type="button" onClick={onCancel} className="p-2 text-[#6B707B] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] cursor-pointer" aria-label="إغلاق">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">عنوان المقال *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">الرابط المختصر (Slug لاتيني) *</label>
            <input
              type="text"
              dir="ltr"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="my-article-slug"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm text-left"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">التصنيف</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-3 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">الكاتب *</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">صفة الكاتب</label>
            <input
              type="text"
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">الملخص التحريري (وصف SEO) *</label>
          <textarea
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">
            محتوى المقال * (يدعم عناوين ## و ### واقتباسات &gt; وقوائم -)
          </label>
          <textarea
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-editorial bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">وقت القراءة (دقائق)</label>
            <input
              type="number"
              min={1}
              max={120}
              value={readTime}
              onChange={(e) => setReadTime(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">الحالة</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
            >
              <option value="published">منشور</option>
              <option value="draft">مسودة</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">النمط الفني للغلاف</label>
            <select
              value={coverVariant}
              onChange={(e) => setCoverVariant(e.target.value as Article['coverVariant'])}
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
            >
              <option value="arch-dark">فحمي ذهبي</option>
              <option value="arch-emerald">زمردي داكن</option>
              <option value="arch-ivory">عاجي تحريري</option>
              <option value="hero">صورة المكتبة الرئيسية</option>
              <option value="tech">صورة التقنية</option>
              <option value="literature">صورة الأدب</option>
              <option value="history">صورة التاريخ</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm pt-6 cursor-pointer">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-[#B8860B]" />
            <span>مقال رئيسي مميز</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">رابط صورة الغلاف (اختياري)</label>
            <input
              type="text"
              dir="ltr"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="/src/assets/images/..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm text-left"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">كلمات مفتاحية (مفصولة بفاصلة)</label>
            <input
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="تقنية, قراءة, ثقافة"
              className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
            />
          </div>
        </div>

        {error && <p className="text-xs text-[#9A3412] dark:text-[#F29E79]">{error}</p>}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] transition-colors rounded-sm cursor-pointer disabled:opacity-60"
          >
            {saving ? 'جارٍ الحفظ...' : 'حفظ المقال'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 text-sm text-[#4A4E59] dark:text-[#C8C4BA] border border-[#E6E2D8] dark:border-[#2E2D2A] rounded-sm cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}

interface BookFormProps {
  initial?: Book | null;
  onCancel: () => void;
  onSave: (book: Book) => Promise<void>;
}

export function BookEditorForm({ initial, onCancel, onSave }: BookFormProps) {
  const [title, setTitle] = useState(initial?.title || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [author, setAuthor] = useState(initial?.author || '');
  const [year, setYear] = useState(initial?.year || 2026);
  const [pages, setPages] = useState(initial?.pages || 280);
  const [rating, setRating] = useState(initial?.rating || 4.7);
  const [category, setCategory] = useState<Category>(initial?.category || CATEGORIES[3]);
  const [isbn, setIsbn] = useState(initial?.isbn || '');
  const [coverTheme, setCoverTheme] = useState<Book['coverTheme']>(initial?.coverTheme || 'midnight');
  const [summary, setSummary] = useState(initial?.summary || '');
  const [review, setReview] = useState(initial?.review || '');
  const [quotesText, setQuotesText] = useState((initial?.quotes || []).join('\n'));
  const [excerptText, setExcerptText] = useState(initial?.excerptText || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanSlug = sanitizeId(slug || `book-${Date.now()}`);
    if (title.trim().length < 2) return setError('عنوان الكتاب مطلوب.');
    if (author.trim().length < 2) return setError('اسم المؤلف مطلوب.');
    if (summary.trim().length < 10) return setError('النبذة يجب أن لا تقل عن ١٠ أحرف.');
    if (review.trim().length < 20) return setError('المراجعة يجب أن لا تقل عن ٢٠ حرفاً.');

    setSaving(true);
    setError('');
    try {
      const today = formatArabicDate();
      const quotes = quotesText
        .split('\n')
        .map((q) => q.trim().slice(0, 400))
        .filter(Boolean)
        .slice(0, 5);

      await onSave({
        id: initial?.id || cleanSlug,
        title: title.trim().slice(0, 160),
        slug: cleanSlug,
        author: author.trim().slice(0, 100),
        year: Math.min(2100, Math.max(1000, Number(year) || 2026)),
        pages: Math.min(5000, Math.max(1, Number(pages) || 200)),
        category,
        rating: Math.min(5, Math.max(0, Number(rating) || 4.5)),
        isbn: isbn.trim().slice(0, 40),
        summary: summary.trim().slice(0, 600),
        review: review.trim().slice(0, 30000),
        quotes,
        coverImage: initial?.coverImage || '',
        coverTheme,
        excerptText: excerptText.trim().slice(0, 12000),
        status: 'published',
        publishedAt: initial?.publishedAt || today,
        updatedAt: today,
      });
    } catch {
      setError('تعذّر حفظ بيانات الكتاب. تحقق من صلاحيات الحساب.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
        <h3 className="text-lg font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
          {initial ? 'تعديل الكتاب' : 'إضافة كتاب جديد'}
        </h3>
        <button type="button" onClick={onCancel} className="p-2 text-[#6B707B] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] cursor-pointer" aria-label="إغلاق">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">عنوان الكتاب *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">الرابط المختصر (Slug لاتيني) *</label>
            <input type="text" dir="ltr" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="book-slug" className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">المؤلف *</label>
            <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">السنة</label>
            <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">الصفحات</label>
            <input type="number" value={pages} onChange={(e) => setPages(Number(e.target.value))} className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">التقييم (0-5)</label>
            <input type="number" step="0.1" min={0} max={5} value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">التصنيف</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="w-full px-2.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm">
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">لون الغلاف</label>
            <select value={coverTheme} onChange={(e) => setCoverTheme(e.target.value as Book['coverTheme'])} className="w-full px-2.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm">
              <option value="midnight">كحلي ليلي</option>
              <option value="emerald">أخضر زمردي</option>
              <option value="bronze">برونزي</option>
              <option value="burgundy">عنّابي</option>
              <option value="slate">رمادي حجري</option>
              <option value="alabaster">عاجي</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">ISBN (اختياري)</label>
          <input type="text" dir="ltr" value={isbn} onChange={(e) => setIsbn(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm text-left" />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">نبذة مختصرة *</label>
          <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm" />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">المراجعة التحريرية الكاملة *</label>
          <textarea rows={6} value={review} onChange={(e) => setReview(e.target.value)} className="w-full px-3.5 py-2 text-sm font-editorial bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">اقتباسات (سطر لكل اقتباس، حتى 5)</label>
            <textarea rows={3} value={quotesText} onChange={(e) => setQuotesText(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">مقتطف آمن / بطاقة قراءة</label>
            <textarea rows={3} value={excerptText} onChange={(e) => setExcerptText(e.target.value)} className="w-full px-3.5 py-2 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm" />
          </div>
        </div>

        {error && <p className="text-xs text-[#9A3412] dark:text-[#F29E79]">{error}</p>}

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={saving} className="px-6 py-2.5 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] transition-colors rounded-sm cursor-pointer disabled:opacity-60">
            {saving ? 'جارٍ الحفظ...' : 'حفظ الكتاب'}
          </button>
          <button type="button" onClick={onCancel} className="px-5 py-2.5 text-sm text-[#4A4E59] dark:text-[#C8C4BA] border border-[#E6E2D8] dark:border-[#2E2D2A] rounded-sm cursor-pointer">
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}
