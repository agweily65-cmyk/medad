import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import {
  type Article,
  type Book,
  type Category,
  type CommentItem,
  type PageName,
  type RouteState,
  type SiteSettings,
} from './types';
import { INITIAL_ARTICLES } from './data/articles';
import { INITIAL_BOOKS } from './data/books';
import { DEFAULT_SETTINGS, INITIAL_COMMENTS } from './data/defaults';
import { auth, db, isAuthorizedAdmin, testConnection } from './lib/firebase';
import { applySeo, DEFAULT_OG_IMAGE, getSiteOrigin, toAbsoluteUrl, toIsoDate } from './lib/seo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { CookieBanner } from './components/CookieBanner';
import { HomePage } from './pages/HomePage';
import { ArticlesPage } from './pages/ArticlesPage';
import { BooksPage } from './pages/BooksPage';
import { ArticleReaderPage } from './pages/ArticleReaderPage';
import { BookDetailsPage } from './pages/BookDetailsPage';
import { ContactPage } from './pages/ContactPage';
import { AboutPage, DmcaPage, PrivacyPolicyPage, TermsPage } from './pages/StaticPages';
import { AdminDashboard } from './pages/AdminDashboard';
import { CATEGORIES } from './types';

function parsePathname(): RouteState {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const searchParams = new URLSearchParams(window.location.search);
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return { page: 'home' };
  const [segment, param] = segments;

  switch (segment) {
    case 'articles': {
      const catParam = searchParams.get('category');
      const matched = CATEGORIES.find((c) => c === catParam);
      return { page: 'articles', category: matched || 'الكل' };
    }
    case 'article':
      return param ? { page: 'article', slug: decodeURIComponent(param) } : { page: 'articles', category: 'الكل' };
    case 'books':
      return { page: 'books' };
    case 'book':
      return param ? { page: 'book', slug: decodeURIComponent(param) } : { page: 'books' };
    case 'about':
      return { page: 'about' };
    case 'contact':
      return { page: 'contact' };
    case 'privacy':
      return { page: 'privacy' };
    case 'terms':
      return { page: 'terms' };
    case 'dmca':
      return { page: 'dmca' };
    case 'admin':
      return { page: 'admin' };
    default:
      return { page: 'home' };
  }
}

function buildRoutePath(page: PageName, slug?: string, category?: Category | 'الكل'): string {
  switch (page) {
    case 'home':
      return '/';
    case 'article':
      return slug ? `/article/${encodeURIComponent(slug)}` : '/articles';
    case 'book':
      return slug ? `/book/${encodeURIComponent(slug)}` : '/books';
    case 'articles':
      return category && category !== 'الكل'
        ? `/articles?category=${encodeURIComponent(category)}`
        : '/articles';
    default:
      return `/${page}`;
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parsePathname());
  const [searchOpen, setSearchOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('midad-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem('midad-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  // Listen for browser back/forward navigation (History API)
  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathname());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Firebase Auth listener + startup connection test
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load live published Firestore records merged gracefully with the 20 baseline articles & 8 books
  const refreshData = useCallback(async (currentUser: User | null = user) => {
    try {
      const admin = isAuthorizedAdmin(currentUser);
      const articlesQuery = admin
        ? query(collection(db, 'articles'), limit(100))
        : query(collection(db, 'articles'), where('status', '==', 'published'), limit(100));
      const booksQuery = admin
        ? query(collection(db, 'books'), limit(100))
        : query(collection(db, 'books'), where('status', '==', 'published'), limit(100));
      const commentsQuery = query(
        collection(db, 'comments'),
        where('status', '==', 'approved'),
        limit(100)
      );

      const [aRes, bRes, cRes, sRes] = await Promise.allSettled([
        getDocs(articlesQuery),
        getDocs(booksQuery),
        getDocs(commentsQuery),
        getDoc(doc(db, 'settings', 'public')),
      ]);

      if (aRes.status === 'fulfilled' && !aRes.value.empty) {
        const remote = aRes.value.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) }));
        setArticles(remote);
      } else {
        setArticles(INITIAL_ARTICLES);
      }

      if (bRes.status === 'fulfilled' && !bRes.value.empty) {
        const remote = bRes.value.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Book, 'id'>) }));
        setBooks(remote);
      } else {
        setBooks(INITIAL_BOOKS);
      }

      if (cRes.status === 'fulfilled') {
        const remoteComments = cRes.value.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommentItem, 'id'>),
        }));
        const mergedMap = new Map<string, CommentItem>();
        INITIAL_COMMENTS.forEach((c) => mergedMap.set(c.id, c));
        remoteComments.forEach((c) => mergedMap.set(c.id, c));
        setComments(Array.from(mergedMap.values()));
      }

      if (sRes.status === 'fulfilled' && sRes.value.exists()) {
        setSettings({ ...DEFAULT_SETTINGS, ...(sRes.value.data() as Partial<SiteSettings>) });
      }
    } catch {
      // Keep baseline content safely available offline or before seeding
    }
  }, [user]);

  useEffect(() => {
    if (!authReady) return;
    void refreshData(user);
  }, [authReady, user, refreshData]);

  const navigate = useCallback(
    (page: PageName, slug?: string, category?: Category | 'الكل') => {
      const nextPath = buildRoutePath(page, slug, category);
      const currentFull = `${window.location.pathname}${window.location.search}`;
      if (currentFull !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }

      if (page === 'article' && slug) {
        setRoute({ page: 'article', slug });
      } else if (page === 'book' && slug) {
        setRoute({ page: 'book', slug });
      } else if (page === 'articles') {
        setRoute({ page: 'articles', category: category || 'الكل' });
      } else {
        setRoute({ page });
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    []
  );

  const activeArticle = useMemo(
    () => (route.page === 'article' ? articles.find((a) => a.slug === route.slug) : undefined),
    [route, articles]
  );

  const activeBook = useMemo(
    () => (route.page === 'book' ? books.find((b) => b.slug === route.slug) : undefined),
    [route, books]
  );

  // Dynamic SEO & Schema.org JSON-LD per route (clean URLs without #)
  useEffect(() => {
    const site = settings.siteName;
    const siteOrigin = getSiteOrigin();
    if (route.page === 'article' && activeArticle) {
      const canonicalPath = `/article/${encodeURIComponent(activeArticle.slug)}`;
      const imagePath = activeArticle.coverImage || DEFAULT_OG_IMAGE;
      const absoluteImage = toAbsoluteUrl(imagePath);
      const publishedIso = toIsoDate(activeArticle.publishedAt);
      const updatedIso = toIsoDate(activeArticle.updatedAt || activeArticle.publishedAt);

      applySeo({
        title: `${activeArticle.title} | ${site}`,
        description: activeArticle.excerpt,
        type: 'article',
        canonicalPath,
        image: imagePath,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: activeArticle.title,
          description: activeArticle.excerpt,
          inLanguage: 'ar',
          image: [absoluteImage],
          datePublished: publishedIso,
          dateModified: updatedIso,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${siteOrigin}${canonicalPath}`,
          },
          author: { '@type': 'Person', name: activeArticle.author },
          publisher: { '@type': 'Organization', name: site },
          articleSection: activeArticle.category,
        },
      });
    } else if (route.page === 'book' && activeBook) {
      const canonicalPath = `/book/${encodeURIComponent(activeBook.slug)}`;
      const imagePath = activeBook.coverImage || DEFAULT_OG_IMAGE;
      const absoluteImage = toAbsoluteUrl(imagePath);

      applySeo({
        title: `مراجعة كتاب ${activeBook.title} — ${activeBook.author} | ${site}`,
        description: activeBook.summary,
        type: 'book',
        canonicalPath,
        image: imagePath,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Book',
          name: activeBook.title,
          description: activeBook.summary,
          image: absoluteImage,
          author: { '@type': 'Person', name: activeBook.author },
          inLanguage: 'ar',
          numberOfPages: activeBook.pages,
          isbn: activeBook.isbn || undefined,
          url: `${siteOrigin}${canonicalPath}`,
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: activeBook.rating,
            bestRating: 5,
            ratingCount: 120,
          },
        },
      });
    } else {
      const titles: Record<PageName, string> = {
        home: `${site} — مجلة المقالات الفكرية ومكتبة الكتب العربية`,
        articles: `أرشيف المقالات | ${site}`,
        article: `المقال | ${site}`,
        books: `مكتبة الكتب والمراجعات | ${site}`,
        book: `تفاصيل الكتاب | ${site}`,
        about: `من نحن | ${site}`,
        contact: `اتصل بنا | ${site}`,
        privacy: `سياسة الخصوصية | ${site}`,
        terms: `شروط الاستخدام | ${site}`,
        dmca: `إخلاء المسؤولية وحقوق الملكية | ${site}`,
        admin: `لوحة التحكم | ${site}`,
      };
      applySeo({
        title: titles[route.page],
        description: settings.tagline,
        type: 'website',
        canonicalPath: buildRoutePath(route.page, route.slug, route.category),
        image: DEFAULT_OG_IMAGE,
      });
    }
  }, [route, activeArticle, activeBook, settings]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#121212] text-[#1A1F2C] dark:text-[#F4F1EA] transition-colors duration-200">
        <Header
          route={route}
          siteName={settings.siteName}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onOpenSearch={() => setSearchOpen(true)}
          onNavigate={navigate}
        />

        <main className="flex-1">
          {route.page === 'home' && (
            <HomePage
              articles={articles}
              books={books}
              settings={settings}
              onSelectArticle={(slug) => navigate('article', slug)}
              onSelectBook={(slug) => navigate('book', slug)}
              onViewAllArticles={(cat) => navigate('articles', undefined, cat)}
              onViewAllBooks={() => navigate('books')}
            />
          )}

          {route.page === 'articles' && (
            <ArticlesPage
              articles={articles}
              initialCategory={route.category || 'الكل'}
              onSelectArticle={(slug) => navigate('article', slug)}
            />
          )}

          {route.page === 'article' &&
            (activeArticle ? (
              <ArticleReaderPage
                article={activeArticle}
                allArticles={articles}
                comments={comments}
                settings={settings}
                onSelectArticle={(slug) => navigate('article', slug)}
                onBack={() => navigate('articles')}
              />
            ) : (
              <div className="max-w-xl mx-auto px-5 py-24 text-center space-y-4">
                <h1 className="text-2xl font-bold font-heading">المقال غير موجود</h1>
                <button
                  type="button"
                  onClick={() => navigate('articles')}
                  className="px-5 py-2.5 text-sm bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] rounded-sm cursor-pointer"
                >
                  تصفح جميع المقالات
                </button>
              </div>
            ))}

          {route.page === 'books' && (
            <BooksPage books={books} onSelectBook={(slug) => navigate('book', slug)} />
          )}

          {route.page === 'book' &&
            (activeBook ? (
              <BookDetailsPage
                book={activeBook}
                relatedBooks={books.filter((b) => b.status === 'published' && b.id !== activeBook.id)}
                onSelectBook={(slug) => navigate('book', slug)}
                onBack={() => navigate('books')}
              />
            ) : (
              <div className="max-w-xl mx-auto px-5 py-24 text-center space-y-4">
                <h1 className="text-2xl font-bold font-heading">الكتاب غير موجود</h1>
                <button
                  type="button"
                  onClick={() => navigate('books')}
                  className="px-5 py-2.5 text-sm bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] rounded-sm cursor-pointer"
                >
                  العودة إلى المكتبة
                </button>
              </div>
            ))}

          {route.page === 'about' && <AboutPage settings={settings} />}
          {route.page === 'contact' && <ContactPage settings={settings} />}
          {route.page === 'privacy' && <PrivacyPolicyPage settings={settings} />}
          {route.page === 'terms' && <TermsPage settings={settings} />}
          {route.page === 'dmca' && <DmcaPage settings={settings} />}
          {route.page === 'admin' && (
            <AdminDashboard
              user={user}
              authReady={authReady}
              articles={articles}
              books={books}
              settings={settings}
              onRefreshPublic={() => refreshData(user)}
            />
          )}
        </main>

        <Footer settings={settings} onNavigate={navigate} />

        <SearchModal
          open={searchOpen}
          articles={articles}
          books={books}
          onClose={() => setSearchOpen(false)}
          onSelectArticle={(slug) => navigate('article', slug)}
          onSelectBook={(slug) => navigate('book', slug)}
        />

        <CookieBanner onNavigatePrivacy={() => navigate('privacy')} />
      </div>
    </ErrorBoundary>
  );
}
