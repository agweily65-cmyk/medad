import type { CommentItem, SiteSettings } from '../types';

const envContactEmail = (import.meta.env.VITE_CONTACT_EMAIL || '').trim();
const envAdsenseClientId = (import.meta.env.VITE_ADSENSE_CLIENT_ID || '').trim();
const envAdsenseEnabled =
  import.meta.env.VITE_ADSENSE_ENABLED === 'true' && Boolean(envAdsenseClientId);

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'مِداد',
  tagline: 'مجلة فكرية ومكتبة كتب عربية مستقلة تبحث عن المعنى العميق وسط ضجيج العصر.',
  contactEmail: envContactEmail || 'contact@midad-journal.com',
  editorialNote:
    'تنشر مِداد مقالات تحليلية أصلية ومراجعات نقدية للكتب وفق معايير تحريرية صارمة تضمن الدقة والاستقلالية الفكرية.',
  location: 'منصة رقمية عربية مستقلة — تحرير عابر للحدود',
  responseTime: 'نرد على الرسائل التحريرية والشراكات خلال يومي عمل.',
  adsenseEnabled: envAdsenseEnabled,
  adsenseClientId: envAdsenseClientId,
  twitterUrl: 'https://x.com',
  linkedinUrl: 'https://linkedin.com',
  youtubeUrl: 'https://youtube.com',
};

export const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: 'seed-c-1',
    articleId: 'art-01',
    authorName: 'عمر المنصور',
    body: 'قراءة متوازنة للغاية تبتعد عن التهويل والتبسيط المخل. أعجبني التركيز على دور التحرير الإنساني في عصر الأتمتة المعرفية.',
    status: 'approved',
    displayDate: '١٨ ديسمبر ٢٠٢٦',
  },
  {
    id: 'seed-c-2',
    articleId: 'art-01',
    authorName: 'رنا السالم',
    body: 'أعتقد أن القيمة الحقيقية ستبقى دائماً لمن يمتلك قدرة على طرح السؤال الجيد وربط المعرفة بسياقها الأخلاقي.',
    status: 'approved',
    displayDate: '٢٠ ديسمبر ٢٠٢٦',
  },
  {
    id: 'seed-c-3',
    articleId: 'art-05',
    authorName: 'طارق العبدالله',
    body: 'تحويل القراءة إلى ممارسة بطيئة ومتأملة هو بالضبط ما أفتقده مؤخراً في زحمة المنشورات السريعة.',
    status: 'approved',
    displayDate: '١٥ ديسمبر ٢٠٢٦',
  },
  {
    id: 'seed-c-4',
    articleId: 'art-13',
    authorName: 'ندى الشريف',
    body: 'مقال يذكّرنا بأن اللغة العربية تحمل في طياتها حساسية جمالية نادرة لا ينبغي أن نضحي بها باسم الاختصار.',
    status: 'approved',
    displayDate: '١٢ ديسمبر ٢٠٢٦',
  },
];

export const EDITORIAL_TEAM = [
  {
    name: 'د. سليم الرافعي',
    role: 'رئيس التحرير',
    bio: 'باحث في فلسفة الثقافة والتحولات الرقمية، يشرف على السياسة التحريرية واختيار الملفات الفصلية في مِداد.',
  },
  {
    name: 'ليلى عبد الرحمن',
    role: 'محررة قسم التقنية والذكاء الاصطناعي',
    bio: 'مهتمة بتقاطع علوم الحاسوب مع الأخلاقيات العامة والمجتمع، وتكتب حول أثر الأنظمة الذكية في العمل والتعليم.',
  },
  {
    name: 'كريم حداد',
    role: 'أمين مكتبة الكتب والمراجعات',
    bio: 'ناقد أدبي ومترجم، يتولى قراءة الإصدارات الفكرية والتاريخية وإعداد المراجعات المطوّلة وملفات القراءة.',
  },
  {
    name: 'نورة القحطاني',
    role: 'محررة الاقتصاد وريادة الأعمال',
    bio: 'مستشارة في استراتيجية المنتجات الرقمية، تركز في كتاباتها على بناء المؤسسات المستدامة والنمو الهادئ.',
  },
];
