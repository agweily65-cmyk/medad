import { CATEGORIES, type Category, type PageName, type SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (page: PageName, slug?: string, category?: Category | 'الكل') => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-[#E6E2D8] dark:border-[#2E2D2A] bg-[#F4F1EA] dark:bg-[#161618] text-[#1A1F2C] dark:text-[#F4F1EA]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand Summary */}
          <div className="md:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-3xl font-bold font-editorial text-[#1A1F2C] dark:text-[#F4F1EA] cursor-pointer"
            >
              {settings.siteName}
            </button>
            <p className="text-sm leading-relaxed text-[#4A4E59] dark:text-[#B8B3A8] max-w-sm">
              {settings.tagline}
            </p>
            <p className="text-xs text-[#6B707B] dark:text-[#989388]">
              للتواصل التحريري: {settings.contactEmail}
            </p>
          </div>

          {/* Categories */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-[#1A1F2C] dark:text-[#F4F1EA]">الأقسام التحريرية</h3>
            <ul className="space-y-2.5 text-sm text-[#4A4E59] dark:text-[#B8B3A8]">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onNavigate('articles', undefined, cat)}
                    className="hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-sm font-semibold text-[#1A1F2C] dark:text-[#F4F1EA]">المنصة</h3>
            <ul className="space-y-2.5 text-sm text-[#4A4E59] dark:text-[#B8B3A8]">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer">
                  الرئيسية
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('articles')} className="hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer">
                  أرشيف المقالات
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('books')} className="hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer">
                  مكتبة الكتب
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer">
                  من نحن
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer">
                  اتصل بنا
                </button>
              </li>
            </ul>
          </div>

          {/* Mandatory AdSense Legal Pages */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-[#1A1F2C] dark:text-[#F4F1EA]">السياسات والشفافية</h3>
            <ul className="space-y-2.5 text-sm text-[#4A4E59] dark:text-[#B8B3A8]">
              <li>
                <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer">
                  سياسة الخصوصية
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('terms')} className="hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer">
                  شروط الاستخدام
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('dmca')} className="hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors cursor-pointer">
                  إخلاء المسؤولية وحقوق الملكية
                </button>
              </li>
              <li className="pt-2 border-t border-[#E6E2D8] dark:border-[#2E2D2A]">
                <button type="button" onClick={() => onNavigate('admin')} className="text-xs text-[#6B707B] dark:text-[#989388] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] transition-colors cursor-pointer">
                  لوحة التحكم الإدارية
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#E6E2D8] dark:border-[#2E2D2A] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B707B] dark:text-[#989388]">
          <p className="tabular-nums">
            © {year} {settings.siteName}. جميع الحقوق التحريرية محفوظة.
          </p>
          <p>{settings.location}</p>
        </div>
      </div>
    </footer>
  );
}
