import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Database,
  Download,
  Edit3,
  LogOut,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type {
  Article,
  Book,
  CommentItem,
  ContactMessage,
  NewsletterSubscriber,
  SiteSettings,
} from '../types';
import {
  ADMIN_EMAIL,
  db,
  getAuthErrorDetails,
  handleFirestoreError,
  isAuthorizedAdmin,
  OperationType,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../lib/firebase';
import { INITIAL_ARTICLES } from '../data/articles';
import { INITIAL_BOOKS } from '../data/books';
import { ArticleEditorForm, BookEditorForm } from '../components/admin/AdminForms';

type AdminTab = 'overview' | 'articles' | 'books' | 'comments' | 'messages' | 'newsletter' | 'settings';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  articles: Article[];
  books: Book[];
  settings: SiteSettings;
  onRefreshPublic: () => Promise<void>;
}

export function AdminDashboard({
  user,
  authReady,
  articles,
  books,
  settings,
  onRefreshPublic,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [authError, setAuthError] = useState('');
  const [authErrorCode, setAuthErrorCode] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [allComments, setAllComments] = useState<CommentItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [editingArticle, setEditingArticle] = useState<Article | null | 'new'>(null);
  const [editingBook, setEditingBook] = useState<Book | null | 'new'>(null);
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const authorized = isAuthorizedAdmin(user);

  const loadAdminData = async () => {
    if (!authorized) return;
    try {
      const [cSnap, mSnap, nSnap] = await Promise.all([
        getDocs(query(collection(db, 'comments'), limit(100))),
        getDocs(query(collection(db, 'contact_messages'), limit(100))),
        getDocs(query(collection(db, 'newsletter'), limit(200))),
      ]);
      setAllComments(cSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CommentItem, 'id'>) })));
      setMessages(mSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) })));
      setSubscribers(
        nSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NewsletterSubscriber, 'id'>) }))
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'admin-collections');
      } catch {
        // Logged cleanly
      }
    }
  };

  useEffect(() => {
    if (authorized) {
      void loadAdminData();
    }
  }, [authorized]);

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3500);
  };

  const handleSignIn = async () => {
    if (signingIn) return;
    setAuthError('');
    setAuthErrorCode('');
    setSigningIn(true);
    try {
      const signed = await signInAdminWithGoogle();
      if (!isAuthorizedAdmin(signed)) {
        const currentEmail = signed.email || 'غير معروف';
        const verifiedNote = signed.emailVerified ? '' : ' (البريد غير موثّق)';
        setAuthError(
          `تم تسجيل الدخول بالحساب (${currentEmail})${verifiedNote}، لكن الدخول للوحة التحكم مقتصر على الحساب المعتمد (${ADMIN_EMAIL}).`
        );
      }
    } catch (err) {
      const details = getAuthErrorDetails(err);
      setAuthError(details.message);
      setAuthErrorCode(details.code);
      console.error('Admin sign-in failed:', details.code, err);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSyncInitialCatalog = async () => {
    setBusy(true);
    try {
      const chunkSize = 20;
      for (let i = 0; i < INITIAL_ARTICLES.length; i += chunkSize) {
        const batch = writeBatch(db);
        INITIAL_ARTICLES.slice(i, i + chunkSize).forEach(({ id, ...art }) => {
          batch.set(doc(db, 'articles', id), {
            ...art,
            coverImage: art.coverImage || '',
            serverUpdatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }

      const bookBatch = writeBatch(db);
      INITIAL_BOOKS.forEach(({ id, ...book }) => {
        bookBatch.set(doc(db, 'books', id), {
          ...book,
          coverImage: book.coverImage || '',
        });
      });
      bookBatch.set(doc(db, 'settings', 'public'), {
        ...draftSettings,
        updatedAt: serverTimestamp(),
      });
      await bookBatch.commit();

      await onRefreshPublic();
      await loadAdminData();
      showToast(
        `تمت مزامنة ${INITIAL_ARTICLES.length} مقالاً و${INITIAL_BOOKS.length} كتاباً وإعدادات الموقع مع قاعدة البيانات بنجاح.`
      );
    } catch (err) {
      showToast('حدث خطأ أثناء المزامنة مع Firestore.');
      handleFirestoreError(err, OperationType.WRITE, 'articles-books-sync');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveArticle = async ({ id, ...article }: Article) => {
    try {
      await setDoc(doc(db, 'articles', id), {
        ...article,
        coverImage: article.coverImage || '',
        serverUpdatedAt: serverTimestamp(),
      });
      setEditingArticle(null);
      await onRefreshPublic();
      showToast('تم حفظ المقال بنجاح.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `articles/${id}`);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'articles', id));
      await onRefreshPublic();
      showToast('تم حذف المقال.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `articles/${id}`);
    }
  };

  const handleSaveBook = async ({ id, ...book }: Book) => {
    try {
      await setDoc(doc(db, 'books', id), {
        ...book,
        coverImage: book.coverImage || '',
      });
      setEditingBook(null);
      await onRefreshPublic();
      showToast('تم حفظ بيانات الكتاب بنجاح.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `books/${id}`);
    }
  };

  const handleDeleteBook = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'books', id));
      await onRefreshPublic();
      showToast('تم حذف الكتاب.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `books/${id}`);
    }
  };

  const handleUpdateCommentStatus = async (comment: CommentItem, status: 'approved' | 'pending') => {
    try {
      await updateDoc(doc(db, 'comments', comment.id), { status });
      setAllComments((prev) => prev.map((c) => (c.id === comment.id ? { ...c, status } : c)));
      await onRefreshPublic();
      showToast(status === 'approved' ? 'تم اعتماد التعليق ونشره.' : 'تم تحويل التعليق لقيد المراجعة.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `comments/${comment.id}`);
    }
  };

  const handleDeleteComment = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'comments', id));
      setAllComments((prev) => prev.filter((c) => c.id !== id));
      await onRefreshPublic();
      showToast('تم حذف التعليق.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `comments/${id}`);
    }
  };

  const handleToggleMessageRead = async (msg: ContactMessage) => {
    const nextStatus = msg.status === 'unread' ? 'read' : 'unread';
    try {
      await updateDoc(doc(db, 'contact_messages', msg.id), { status: nextStatus });
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status: nextStatus } : m)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contact_messages/${msg.id}`);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contact_messages', id));
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contact_messages/${id}`);
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'newsletter', id));
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `newsletter/${id}`);
    }
  };

  const handleExportSubscribersCsv = () => {
    const rows = ['email,date', ...subscribers.map((s) => `${s.email},"${s.displayDate}"`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'midad-newsletter-subscribers.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await setDoc(doc(db, 'settings', 'public'), {
        ...draftSettings,
        updatedAt: serverTimestamp(),
      });
      await onRefreshPublic();
      showToast('تم حفظ إعدادات الموقع و Google AdSense بنجاح.');
    } catch (err) {
      showToast('تعذّر حفظ الإعدادات. تحقق من صحة البريد الإلكتروني.');
      handleFirestoreError(err, OperationType.WRITE, 'settings/public');
    } finally {
      setBusy(false);
    }
  };

  const downloadSeoFile = (filename: 'ads.txt' | 'robots.txt' | 'sitemap.xml') => {
    const origin = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/+$/, '');
    let body = '';
    if (filename === 'ads.txt') {
      const pubId = draftSettings.adsenseClientId.replace(/^ca-/, '').trim() || 'pub-0000000000000000';
      body = `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`;
    } else if (filename === 'robots.txt') {
      body = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${origin}/sitemap.xml\n`;
    } else {
      const urls = [
        `${origin}/`,
        `${origin}/articles`,
        `${origin}/books`,
        `${origin}/about`,
        `${origin}/contact`,
        `${origin}/privacy`,
        `${origin}/terms`,
        `${origin}/dmca`,
        ...articles.filter((a) => a.status === 'published').map((a) => `${origin}/article/${encodeURIComponent(a.slug)}`),
        ...books.filter((b) => b.status === 'published').map((b) => `${origin}/book/${encodeURIComponent(b.slug)}`),
      ];
      body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `  <url><loc>${u}</loc></url>`)
        .join('\n')}\n</urlset>`;
    }
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center text-sm text-[#6B707B]">
        جارٍ التحقق من جلسة الإدارة...
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center space-y-6">
        <div className="w-12 h-12 mx-auto rounded-sm bg-[#F2EFE9] dark:bg-[#1E1E22] flex items-center justify-center text-[#B8860B]">
          <Shield className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
            لوحة التحكم الإدارية
          </h1>
          <p className="text-sm text-[#6B707B] dark:text-[#989388] leading-relaxed">
            واجهة الزوار مفتوحة للجميع دون تسجيل دخول. هذا القسم مخصص لهيئة التحرير لإدارة المقالات والكتب والتعليقات وإعدادات الموقع.
          </p>
        </div>

        {authError && (
          <div className="p-4 text-right bg-[#FFF5F2] dark:bg-[#2A1916] border border-[#9A3412]/25 dark:border-[#F29E79]/30 space-y-1.5">
            <p className="text-xs leading-relaxed text-[#9A3412] dark:text-[#F29E79]">
              {authError}
            </p>
            {authErrorCode && (
              <p dir="ltr" className="text-[11px] font-mono text-[#7C2D12] dark:text-[#E5B8A6] text-left">
                {authErrorCode}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleSignIn()}
            className="w-full py-3 px-6 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] transition-colors rounded-sm cursor-pointer disabled:opacity-60"
          >
            {signingIn ? 'جارٍ فتح نافذة Google...' : 'تسجيل الدخول بحساب Google المعتمد'}
          </button>

          <a
            href={typeof window !== 'undefined' ? `${window.location.origin}/admin` : '/admin'}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-5 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#4A4E59] dark:text-[#C8C4BA] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] hover:border-[#B8860B] transition-colors rounded-sm"
          >
            فتح لوحة الإدارة في تبويب مستقل
          </a>

          {user && (
            <div className="pt-2 space-y-1.5">
              <p className="text-xs text-[#6B707B] dark:text-[#989388]">
                مسجل حالياً بحساب: <span dir="ltr" className="font-medium">{user.email}</span>
              </p>
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="text-xs text-[#6B707B] underline underline-offset-4 cursor-pointer"
              >
                تسجيل الخروج والتبديل لحساب آخر
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const pendingComments = allComments.filter((c) => c.status === 'pending').length;
  const unreadMessages = messages.filter((m) => m.status === 'unread').length;

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'نظرة عامة' },
    { id: 'articles', label: `المقالات (${articles.length})` },
    { id: 'books', label: `الكتب (${books.length})` },
    { id: 'comments', label: `التعليقات (${pendingComments})` },
    { id: 'messages', label: `الرسائل (${unreadMessages})` },
    { id: 'newsletter', label: `النشرة (${subscribers.length})` },
    { id: 'settings', label: 'الإعدادات و AdSense' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
        <div>
          <p className="text-xs text-[#B8860B] dark:text-[#D4A536] font-medium mb-1">
            الإدارة التحريرية — {user?.email}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
            لوحة تحكم {settings.siteName}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => void signOutAdmin()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#4A4E59] dark:text-[#C8C4BA] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>

      {notice && (
        <div className="p-3.5 bg-[#F2EFE9] dark:bg-[#1E2420] border border-[#1B4332]/30 text-sm text-[#1B4332] dark:text-[#9FD5B9] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setEditingArticle(null);
              setEditingBook(null);
            }}
            className={`px-4 py-2 text-sm font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212]'
                : 'text-[#4A4E59] dark:text-[#B8B3A8] hover:bg-[#EFECE4] dark:hover:bg-[#222226]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-10">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'المقالات المنشورة', value: articles.filter((a) => a.status === 'published').length },
              { label: 'الكتب والمراجعات', value: books.length },
              { label: 'تعليقات بانتظار الاعتماد', value: pendingComments },
              { label: 'رسائل غير مقروءة', value: unreadMessages },
              { label: 'المشتركون في النشرة', value: subscribers.length },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-5 bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A]"
              >
                <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-2">{stat.label}</p>
                <p className="text-3xl font-bold font-heading tabular-nums text-[#1A1F2C] dark:text-[#F4F1EA]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="p-6 sm:p-8 bg-[#F4F1EA] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-lg font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
                مزامنة المحتوى التأسيسي مع Firestore
              </h2>
              <p className="text-sm text-[#4A4E59] dark:text-[#C8C4BA] leading-relaxed">
                انقر على الزر التالي لرفع {INITIAL_ARTICLES.length} مقالاً حصرياً و{INITIAL_BOOKS.length} كتاباً وإعدادات الموقع الافتراضية إلى قاعدة بيانات Firestore حتى تتمكن من تعديلها وإدارتها مباشرة.
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSyncInitialCatalog()}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Database className="w-4 h-4" />
              <span>{busy ? 'جارٍ المزامنة...' : 'مزامنة المحتوى الآن'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ARTICLES */}
      {tab === 'articles' && (
        <div className="space-y-6">
          {editingArticle ? (
            <ArticleEditorForm
              initial={editingArticle === 'new' ? null : editingArticle}
              onCancel={() => setEditingArticle(null)}
              onSave={handleSaveArticle}
            />
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold font-heading">إدارة المقالات</h2>
                <button
                  type="button"
                  onClick={() => setEditingArticle('new')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] rounded-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>مقال جديد</span>
                </button>
              </div>
              <div className="overflow-x-auto border border-[#E6E2D8] dark:border-[#2E2D2A]">
                <table className="w-full text-right text-sm">
                  <thead className="bg-[#F4F1EA] dark:bg-[#1A1A1D] text-xs text-[#6B707B] dark:text-[#989388] border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">العنوان</th>
                      <th className="py-3 px-4 font-semibold">التصنيف</th>
                      <th className="py-3 px-4 font-semibold">الكاتب</th>
                      <th className="py-3 px-4 font-semibold">الحالة</th>
                      <th className="py-3 px-4 font-semibold">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE8DF] dark:divide-[#262523]">
                    {articles.map((art) => (
                      <tr key={art.id} className="bg-[#FFFFFF] dark:bg-[#141416]">
                        <td className="py-3.5 px-4 font-medium max-w-sm truncate">{art.title}</td>
                        <td className="py-3.5 px-4 text-xs text-[#6B707B] whitespace-nowrap">{art.category}</td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">{art.author}</td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          {art.status === 'published' ? 'منشور' : 'مسودة'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingArticle(art)}
                              className="p-1.5 text-[#4A4E59] hover:text-[#B8860B] cursor-pointer"
                              title="تعديل"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteArticle(art.id)}
                              className="p-1.5 text-[#4A4E59] hover:text-[#9A3412] cursor-pointer"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* BOOKS */}
      {tab === 'books' && (
        <div className="space-y-6">
          {editingBook ? (
            <BookEditorForm
              initial={editingBook === 'new' ? null : editingBook}
              onCancel={() => setEditingBook(null)}
              onSave={handleSaveBook}
            />
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold font-heading">إدارة مكتبة الكتب</h2>
                <button
                  type="button"
                  onClick={() => setEditingBook('new')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] rounded-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>كتاب جديد</span>
                </button>
              </div>
              <div className="overflow-x-auto border border-[#E6E2D8] dark:border-[#2E2D2A]">
                <table className="w-full text-right text-sm">
                  <thead className="bg-[#F4F1EA] dark:bg-[#1A1A1D] text-xs text-[#6B707B] border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">الكتاب</th>
                      <th className="py-3 px-4 font-semibold">المؤلف</th>
                      <th className="py-3 px-4 font-semibold">السنة</th>
                      <th className="py-3 px-4 font-semibold">التقييم</th>
                      <th className="py-3 px-4 font-semibold">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE8DF] dark:divide-[#262523]">
                    {books.map((book) => (
                      <tr key={book.id} className="bg-[#FFFFFF] dark:bg-[#141416]">
                        <td className="py-3.5 px-4 font-medium">{book.title}</td>
                        <td className="py-3.5 px-4 text-xs text-[#6B707B]">{book.author}</td>
                        <td className="py-3.5 px-4 text-xs tabular-nums">{book.year}</td>
                        <td className="py-3.5 px-4 text-xs tabular-nums">{book.rating.toFixed(1)}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => setEditingBook(book)} className="p-1.5 text-[#4A4E59] hover:text-[#B8860B] cursor-pointer" title="تعديل">
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button type="button" onClick={() => void handleDeleteBook(book.id)} className="p-1.5 text-[#4A4E59] hover:text-[#9A3412] cursor-pointer" title="حذف">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* COMMENTS */}
      {tab === 'comments' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold font-heading">مراجعة تعليقات القراء</h2>
          {allComments.length === 0 ? (
            <p className="text-sm text-[#6B707B] py-10">لا توجد تعليقات مرسلة في قاعدة البيانات حالياً.</p>
          ) : (
            <div className="divide-y divide-[#E6E2D8] dark:divide-[#2E2D2A] border border-[#E6E2D8] dark:border-[#2E2D2A]">
              {allComments.map((c) => (
                <div key={c.id} className="p-5 bg-[#FFFFFF] dark:bg-[#1A1A1D] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#6B707B]">
                      <strong className="text-[#1A1F2C] dark:text-[#F4F1EA]">{c.authorName}</strong> · {c.displayDate} ·{' '}
                      {c.status === 'approved' ? 'معتمد' : 'بانتظار الاعتماد'}
                    </p>
                    <p className="text-sm font-editorial">{c.body}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {c.status === 'pending' ? (
                      <button
                        type="button"
                        onClick={() => void handleUpdateCommentStatus(c, 'approved')}
                        className="px-3 py-1.5 text-xs font-medium bg-[#1B4332] text-white rounded-sm cursor-pointer"
                      >
                        اعتماد
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleUpdateCommentStatus(c, 'pending')}
                        className="px-3 py-1.5 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] rounded-sm cursor-pointer"
                      >
                        إخفاء
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDeleteComment(c.id)}
                      className="p-1.5 text-[#9A3412] cursor-pointer"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CONTACT MESSAGES */}
      {tab === 'messages' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold font-heading">رسائل صفحة اتصل بنا</h2>
          {messages.length === 0 ? (
            <p className="text-sm text-[#6B707B] py-10">لا توجد رسائل واردة حالياً.</p>
          ) : (
            <div className="divide-y divide-[#E6E2D8] dark:divide-[#2E2D2A] border border-[#E6E2D8] dark:border-[#2E2D2A]">
              {messages.map((m) => (
                <div key={m.id} className="p-5 bg-[#FFFFFF] dark:bg-[#1A1A1D] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold">
                      {m.subject}{' '}
                      <span className="text-xs font-normal text-[#6B707B]">
                        — {m.status === 'unread' ? 'جديدة' : 'مقروءة'}
                      </span>
                    </p>
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => void handleToggleMessageRead(m)}
                        className="px-3 py-1 border border-[#E6E2D8] dark:border-[#2E2D2A] rounded-sm cursor-pointer"
                      >
                        {m.status === 'unread' ? 'تحديد كمقروءة' : 'تحديد كغير مقروءة'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteMessage(m.id)}
                        className="p-1.5 text-[#9A3412] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#6B707B]">
                    {m.name} · <span dir="ltr">{m.email}</span> · {m.displayDate}
                  </p>
                  <p className="text-sm font-editorial leading-relaxed pt-1">{m.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* NEWSLETTER */}
      {tab === 'newsletter' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold font-heading">المشتركون في النشرة البريدية</h2>
            {subscribers.length > 0 && (
              <button
                type="button"
                onClick={handleExportSubscribersCsv}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#E6E2D8] dark:border-[#2E2D2A] rounded-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تصدير CSV</span>
              </button>
            )}
          </div>
          {subscribers.length === 0 ? (
            <p className="text-sm text-[#6B707B] py-10">لا يوجد مشتركون مسجلون بعد.</p>
          ) : (
            <div className="divide-y divide-[#E6E2D8] dark:divide-[#2E2D2A] border border-[#E6E2D8] dark:border-[#2E2D2A]">
              {subscribers.map((s) => (
                <div key={s.id} className="px-5 py-3.5 bg-[#FFFFFF] dark:bg-[#1A1A1D] flex items-center justify-between text-sm">
                  <div>
                    <span dir="ltr" className="font-medium">{s.email}</span>
                    <span className="text-xs text-[#6B707B] mr-3">{s.displayDate}</span>
                  </div>
                  <button type="button" onClick={() => void handleDeleteSubscriber(s.id)} className="p-1.5 text-[#9A3412] cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SETTINGS & ADSENSE */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveSettings} className="lg:col-span-8 space-y-5 bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] p-6 sm:p-8">
            <h2 className="text-lg font-bold font-heading pb-3 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
              إعدادات الموقع وبيانات التواصل
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">اسم الموقع</label>
                <input
                  type="text"
                  value={draftSettings.siteName}
                  onChange={(e) => setDraftSettings({ ...draftSettings, siteName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">البريد الإلكتروني الرسمي (يظهر في السياسات واتصل بنا)</label>
                <input
                  type="email"
                  dir="ltr"
                  value={draftSettings.contactEmail}
                  onChange={(e) => setDraftSettings({ ...draftSettings, contactEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm text-left"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">الوصف المختصر (Tagline)</label>
              <input
                type="text"
                value={draftSettings.tagline}
                onChange={(e) => setDraftSettings({ ...draftSettings, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">المقر / النطاق</label>
                <input
                  type="text"
                  value={draftSettings.location}
                  onChange={(e) => setDraftSettings({ ...draftSettings, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">موعد الاستجابة للرسائل</label>
                <input
                  type="text"
                  value={draftSettings.responseTime}
                  onChange={(e) => setDraftSettings({ ...draftSettings, responseTime: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E2D8] dark:border-[#2E2D2A] space-y-4">
              <h3 className="text-base font-bold font-heading">إعدادات Google AdSense</h3>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftSettings.adsenseEnabled}
                  onChange={(e) => setDraftSettings({ ...draftSettings, adsenseEnabled: e.target.checked })}
                  className="accent-[#B8860B]"
                />
                <span>إظهار مواضع الإعلانات المخصّصة (AdSense Slots)</span>
              </label>
              <div>
                <label className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1">
                  معرّف الناشر (Publisher ID)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={draftSettings.adsenseClientId}
                  onChange={(e) => setDraftSettings({ ...draftSettings, adsenseClientId: e.target.value })}
                  placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] rounded-sm text-left"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] transition-colors rounded-sm cursor-pointer disabled:opacity-60"
            >
              {busy ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
            </button>
          </form>

          <aside className="lg:col-span-4 space-y-4 bg-[#F4F1EA] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] p-6 h-fit">
            <h3 className="text-base font-bold font-heading">ملفات SEO و AdSense الجاهزة</h3>
            <p className="text-xs leading-relaxed text-[#4A4E59] dark:text-[#C8C4BA]">
              يمكنك تنزيل نسخ محدثة من الملفات الفنية ورفعها في جذر نطاقك عند النشر النهائي.
            </p>
            <div className="space-y-2.5 pt-2">
              {(['ads.txt', 'sitemap.xml', 'robots.txt'] as const).map((file) => (
                <button
                  key={file}
                  type="button"
                  onClick={() => downloadSeoFile(file)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-sm bg-[#FAF9F6] dark:bg-[#121212] border border-[#DDD7CB] dark:border-[#34322E] hover:border-[#B8860B] rounded-sm cursor-pointer"
                >
                  <span dir="ltr" className="font-mono text-xs">{file}</span>
                  <Download className="w-4 h-4 text-[#B8860B]" />
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
