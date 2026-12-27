export const CATEGORIES = [
  'التقنية والذكاء الاصطناعي',
  'تطوير الذات',
  'ريادة الأعمال',
  'الأدب والثقافة',
  'التاريخ',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: Category;
  author: string;
  authorRole?: string;
  publishedAt: string;
  updatedAt: string;
  readTime: number;
  views: number;
  featured: boolean;
  status: 'published' | 'draft';
  coverImage?: string;
  coverVariant: 'hero' | 'tech' | 'literature' | 'history' | 'arch-dark' | 'arch-ivory' | 'arch-emerald';
  keywords?: string[];
}

export interface Book {
  id: string;
  title: string;
  slug: string;
  author: string;
  year: number;
  pages: number;
  category: Category;
  rating: number;
  isbn?: string;
  summary: string;
  review: string;
  quotes?: string[];
  coverImage?: string;
  coverTheme: 'philosophy' | 'architecture' | 'midnight' | 'emerald' | 'alabaster' | 'burgundy' | 'slate' | 'bronze';
  excerptText?: string;
  status: 'published' | 'draft';
  publishedAt: string;
  updatedAt?: string;
}

export interface CommentItem {
  id: string;
  articleId: string;
  authorName: string;
  body: string;
  status: 'pending' | 'approved';
  displayDate: string;
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read';
  displayDate: string;
  createdAt?: unknown;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  displayDate: string;
  createdAt?: unknown;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  contactEmail: string;
  editorialNote: string;
  location: string;
  responseTime: string;
  adsenseEnabled: boolean;
  adsenseClientId: string;
  twitterUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
}

export type PageName =
  | 'home'
  | 'articles'
  | 'article'
  | 'books'
  | 'book'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'dmca'
  | 'admin';

export interface RouteState {
  page: PageName;
  slug?: string;
  category?: Category | 'الكل';
}
