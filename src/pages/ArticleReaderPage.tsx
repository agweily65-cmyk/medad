import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  List,
  MessageSquare,
  Share2,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { Article, CommentItem, SiteSettings } from '../types';
import { parseEditorialContent } from '../lib/markdown';
import { EditorialVisual } from '../components/EditorialVisual';
import { EditorialProse } from '../components/EditorialProse';
import { AdSlot } from '../components/AdSlot';
import { db, formatArabicDate, handleFirestoreError, OperationType } from '../lib/firebase';

interface ArticleReaderPageProps {
  article: Article;
  allArticles: Article[];
  comments: CommentItem[];
  settings: SiteSettings;
  onSelectArticle: (slug: string) => void;
  onBack: () => void;
}

export function ArticleReaderPage({
  article,
  allArticles,
  comments,
  settings,
  onSelectArticle,
  onBack,
}: ArticleReaderPageProps) {
  const [progress, setProgress] = useState(0);
  const [fontSize, setFontSize] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('midad-reader-font'));
      return saved >= 16 && saved <= 24 ? saved : 19;
    } catch {
      return 19;
    }
  });
  const [copied, setCopied] = useState(false);
  const [tocOpenMobile, setTocOpenMobile] = useState(false);

  // Comment form state
  const [authorName, setAuthorName] = useState('');
  const [body, setBody] = useState('');
  const [commentState, setCommentState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [commentMsg, setCommentMsg] = useState('');

  const { toc } = useMemo(() => parseEditorialContent(article.content), [article.content]);

  const relatedArticles = useMemo(() => {
    const sameCat = allArticles.filter(
      (a) => a.status === 'published' && a.id !== article.id && a.category === article.category
    );
    const others = allArticles.filter(
      (a) => a.status === 'published' && a.id !== article.id && a.category !== article.category
    );
    return [...sameCat, ...others].slice(0, 3);
  }, [allArticles, article]);

  const approvedComments = useMemo(
    () => comments.filter((c) => c.articleId === article.id && c.status === 'approved'),
    [comments, article.id]
  );

  // Smooth scroll progress bar (compositor-only scaleX)
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [article.id]);

  const adjustFont = (delta: number) => {
    setFontSize((prev) => {
      const next = Math.min(24, Math.max(16, prev + delta));
      try {
        window.localStorage.setItem('midad-reader-font', String(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const resetFont = () => {
    setFontSize(19);
    try {
      window.localStorage.setItem('midad-reader-font', '19');
    } catch {
      // Ignore storage error
    }
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSharePlatform = (platform: 'x' | 'linkedin' | 'whatsapp' | 'facebook') => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(article.title);
    const urls: Record<typeof platform, string> = {
      x: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    };
    const anchor = document.createElement('a');
    anchor.href = urls[platform];
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  const handleCommentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = authorName.trim();
    const cleanBody = body.trim();
    if (cleanName.length < 2) {
      setCommentState('error');
      setCommentMsg('يرجى كتابة الاسم (حرفان على الأقل).');
      return;
    }
    if (cleanBody.length < 5) {
      setCommentState('error');
      setCommentMsg('يرجى كتابة تعليق لا يقل عن ٥ أحرف.');
      return;
    }
    if (cleanBody.length > 1500) {
      setCommentState('error');
      setCommentMsg('التعليق طويل جداً (الحد الأقصى ١٥٠٠ حرف).');
      return;
    }

    setCommentState('loading');
    setCommentMsg('');
    const commentId = `c-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    try {
      await setDoc(doc(db, 'comments', commentId), {
        articleId: article.id,
        authorName: cleanName.slice(0, 80),
        body: cleanBody.slice(0, 1500),
        status: 'pending',
        displayDate: formatArabicDate(),
        createdAt: serverTimestamp(),
      });
      setAuthorName('');
      setBody('');
      setCommentState('success');
      setCommentMsg('تم إرسال تعليقك بنجاح، وسيظهر للقراء فور مراجعته واعتماده من هيئة التحرير.');
    } catch (err) {
      setCommentState('error');
      setCommentMsg('تعذّر إرسال التعليق حالياً. يرجى المحاولة لاحقاً.');
      try {
        handleFirestoreError(err, OperationType.CREATE, `comments/${commentId}`);
      } catch {
        // Logged cleanly
      }
    }
  };

  return (
    <>
      {/* Thin sticky Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-[3px] z-50 pointer-events-none bg-transparent"
      >
        <div
          className="h-full bg-[#B8860B] dark:bg-[#D4A536] origin-right transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <article className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Back Breadcrumb */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-[#6B707B] dark:text-[#989388] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] mb-8 transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى المقالات</span>
        </button>

        {/* Editorial Article Header */}
        <header className="max-w-3xl mx-auto text-right mb-10">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6B707B] dark:text-[#989388] mb-4">
            <span className="text-[#B8860B] dark:text-[#D4A536]">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.readTime} دقائق قراءة</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.views.toLocaleString('ar-EG')} قراءة</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold font-heading leading-[1.3] text-[#1A1F2C] dark:text-[#F4F1EA] editorial-balance mb-5">
            {article.title}
          </h1>

          <p className="text-lg font-editorial leading-[1.8] text-[#4A4E59] dark:text-[#C8C4BA] mb-8">
            {article.excerpt}
          </p>

          {/* Author & Dates + Typography Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 border-t border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
            <div className="text-sm space-y-0.5">
              <p className="font-semibold text-[#1A1F2C] dark:text-[#F4F1EA]">
                {article.author}
                {article.authorRole && (
                  <span className="font-normal text-[#6B707B] dark:text-[#989388]"> — {article.authorRole}</span>
                )}
              </p>
              <p className="text-xs text-[#6B707B] dark:text-[#989388]">
                نُشر في {article.publishedAt} · آخر تحديث {article.updatedAt}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0" aria-label="التحكم في حجم الخط">
              <button
                type="button"
                onClick={() => adjustFont(-1)}
                disabled={fontSize <= 16}
                className="px-2.5 py-1.5 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] disabled:opacity-40 rounded-sm cursor-pointer"
                title="تصغير الخط"
              >
                A-
              </button>
              <button
                type="button"
                onClick={resetFont}
                className="px-2.5 py-1.5 text-xs tabular-nums text-[#6B707B] dark:text-[#989388] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] cursor-pointer"
                title="الحجم الافتراضي"
              >
                {fontSize}
              </button>
              <button
                type="button"
                onClick={() => adjustFont(1)}
                disabled={fontSize >= 24}
                className="px-2.5 py-1.5 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] disabled:opacity-40 rounded-sm cursor-pointer"
                title="تكبير الخط"
              >
                A+
              </button>
            </div>
          </div>
        </header>

        {/* Featured Editorial Visual */}
        <figure className="max-w-4xl mx-auto mb-12">
          <EditorialVisual article={article} aspectClass="aspect-[16/9]" priority />
          <figcaption className="mt-2.5 text-xs font-editorial text-[#6B707B] dark:text-[#989388]">
            ملف تحريري — قسم {article.category}
          </figcaption>
        </figure>

        {/* Reading Layout: Table of Contents Rail + Main Prose */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Desktop Sticky Table of Contents */}
          {toc.length > 0 && (
            <aside className="lg:col-span-3 lg:sticky lg:top-24 order-1">
              {/* Mobile Collapsible TOC */}
              <div className="lg:hidden border border-[#E6E2D8] dark:border-[#2E2D2A] bg-[#F5F2EC]/60 dark:bg-[#1A1A1D] p-4 mb-4">
                <button
                  type="button"
                  onClick={() => setTocOpenMobile((p) => !p)}
                  className="w-full flex items-center justify-between text-sm font-semibold text-[#1A1F2C] dark:text-[#F4F1EA] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <List className="w-4 h-4 text-[#B8860B]" />
                    جدول المحتويات
                  </span>
                  <span className="text-xs text-[#6B707B]">{tocOpenMobile ? 'إخفاء' : 'عرض'}</span>
                </button>
                {tocOpenMobile && (
                  <ul className="mt-4 space-y-2.5 text-sm border-t border-[#E6E2D8] dark:border-[#2E2D2A] pt-3">
                    {toc.map((entry) => (
                      <li key={entry.id} className={entry.level === 3 ? 'pr-3 text-xs' : ''}>
                        <a
                          href={`#${entry.id}`}
                          onClick={() => setTocOpenMobile(false)}
                          className="text-[#4A4E59] dark:text-[#C8C4BA] hover:text-[#B8860B] dark:hover:text-[#D4A536]"
                        >
                          {entry.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Desktop TOC */}
              <nav aria-label="جدول المحتويات" className="hidden lg:block space-y-4">
                <h2 className="text-xs font-semibold text-[#6B707B] dark:text-[#989388] pb-2 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
                  محتويات المقال
                </h2>
                <ul className="space-y-2.5 text-sm">
                  {toc.map((entry) => (
                    <li key={entry.id} className={entry.level === 3 ? 'pr-3 text-xs' : ''}>
                      <a
                        href={`#${entry.id}`}
                        className="text-[#4A4E59] dark:text-[#B8B3A8] hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors leading-relaxed block"
                      >
                        {entry.text}
                      </a>
                    </li>
                  ))}
                </ul>

                {settings.adsenseEnabled && /^ca-pub-\d{10,}$/i.test((settings.adsenseClientId || '').trim()) && (
                  <div className="pt-8">
                    <AdSlot
                      enabled={settings.adsenseEnabled}
                      clientId={settings.adsenseClientId}
                      format="rectangle"
                    />
                  </div>
                )}
              </nav>
            </aside>
          )}

          {/* Main Prose Column */}
          <div className={toc.length > 0 ? 'lg:col-span-9 max-w-[68ch] order-2' : 'lg:col-span-12 max-w-[68ch] mx-auto'}>
            <EditorialProse content={article.content} fontSize={fontSize} />

            {/* Keywords (clean unboxed metadata) */}
            {article.keywords && article.keywords.length > 0 && (
              <div className="mt-10 pt-6 border-t border-[#E6E2D8] dark:border-[#2E2D2A] text-xs text-[#6B707B] dark:text-[#989388]">
                <span className="font-semibold text-[#1A1F2C] dark:text-[#F4F1EA] ml-2">الكلمات المفتاحية:</span>
                {article.keywords.join(' · ')}
              </div>
            )}

            {/* Share Toolbar */}
            <div className="mt-8 py-5 border-t border-b border-[#E6E2D8] dark:border-[#2E2D2A] flex flex-wrap items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#1A1F2C] dark:text-[#F4F1EA]">
                <Share2 className="w-4 h-4 text-[#B8860B]" />
                شارك هذا المقال
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSharePlatform('x')}
                  className="px-3.5 py-1.5 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] rounded-sm cursor-pointer"
                >
                  X
                </button>
                <button
                  type="button"
                  onClick={() => handleSharePlatform('linkedin')}
                  className="px-3.5 py-1.5 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] rounded-sm cursor-pointer"
                >
                  LinkedIn
                </button>
                <button
                  type="button"
                  onClick={() => handleSharePlatform('whatsapp')}
                  className="px-3.5 py-1.5 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] rounded-sm cursor-pointer"
                >
                  واتساب
                </button>
                <button
                  type="button"
                  onClick={() => handleSharePlatform('facebook')}
                  className="px-3.5 py-1.5 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] rounded-sm cursor-pointer"
                >
                  فيسبوك
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] rounded-sm cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
                </button>
              </div>
            </div>

            {/* In-article horizontal AdSense slot (auto-hidden without real ca-pub ID) */}
            {settings.adsenseEnabled && /^ca-pub-\d{10,}$/i.test((settings.adsenseClientId || '').trim()) && (
              <div className="my-10">
                <AdSlot
                  enabled={settings.adsenseEnabled}
                  clientId={settings.adsenseClientId}
                />
              </div>
            )}

            {/* Organized Comments Section */}
            <section aria-label="التعليقات" className="mt-12 pt-8 border-t border-[#E6E2D8] dark:border-[#2E2D2A]">
              <h2 className="inline-flex items-center gap-2 text-xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-6">
                <MessageSquare className="w-5 h-5 text-[#B8860B]" />
                <span>التعليقات ({approvedComments.length})</span>
              </h2>

              <form onSubmit={handleCommentSubmit} className="space-y-4 mb-10 bg-[#F4F1EA]/70 dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] p-6">
                <div>
                  <label htmlFor="comment-name" className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1.5">
                    الاسم الكامل
                  </label>
                  <input
                    id="comment-name"
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="اكتب اسمك كما تحب أن يظهر"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] text-[#1A1F2C] dark:text-[#F4F1EA] focus:outline-none focus:border-[#B8860B] rounded-sm"
                  />
                </div>
                <div>
                  <label htmlFor="comment-body" className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1.5">
                    مشاركتك أو تعليقك
                  </label>
                  <textarea
                    id="comment-body"
                    rows={4}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="شاركنا رأيك أو سؤالك حول هذا المقال..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] text-[#1A1F2C] dark:text-[#F4F1EA] focus:outline-none focus:border-[#B8860B] rounded-sm resize-y"
                  />
                </div>

                {commentState === 'success' && (
                  <p className="text-xs text-[#1B4332] dark:text-[#9FD5B9]">{commentMsg}</p>
                )}
                {commentState === 'error' && (
                  <p className="text-xs text-[#9A3412] dark:text-[#F29E79]">{commentMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={commentState === 'loading'}
                  className="px-6 py-2.5 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] transition-colors disabled:opacity-60 rounded-sm cursor-pointer"
                >
                  {commentState === 'loading' ? 'جارٍ الإرسال...' : 'إرسال التعليق للمراجعة'}
                </button>
              </form>

              {approvedComments.length === 0 ? (
                <p className="text-sm text-[#6B707B] dark:text-[#989388]">
                  لا توجد تعليقات معتمدة بعد. كن أول من يشاركنا رأيه.
                </p>
              ) : (
                <div className="divide-y divide-[#E6E2D8] dark:divide-[#2E2D2A]">
                  {approvedComments.map((comment) => (
                    <div key={comment.id} className="py-5 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#6B707B] dark:text-[#989388]">
                        <span className="font-semibold text-[#1A1F2C] dark:text-[#F4F1EA]">
                          {comment.authorName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{comment.displayDate}</span>
                      </div>
                      <p className="text-sm font-editorial leading-relaxed text-[#2F333E] dark:text-[#D6D2C9]">
                        {comment.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Related Articles */}
        <section className="mt-20 pt-12 border-t border-[#E6E2D8] dark:border-[#2E2D2A]">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
              مقالات ذات صلة
            </h2>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm text-[#6B707B] dark:text-[#989388] hover:text-[#B8860B] cursor-pointer"
            >
              <span>كل المقالات</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedArticles.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectArticle(rel.slug)}
                className="group text-right flex flex-col cursor-pointer"
              >
                <EditorialVisual article={rel} aspectClass="aspect-[4/3]" className="mb-4" />
                <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-1.5">
                  {rel.category} · <span className="tabular-nums">{rel.readTime} دقائق</span>
                </p>
                <h3 className="text-base font-bold font-heading leading-snug text-[#1A1F2C] dark:text-[#F4F1EA] group-hover:text-[#B8860B] dark:group-hover:text-[#D4A536] transition-colors">
                  {rel.title}
                </h3>
              </button>
            ))}
          </div>
        </section>
      </article>
    </>
  );
}
