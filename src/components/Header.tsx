import { useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import type { PageName, RouteState } from '../types';

interface HeaderProps {
  route: RouteState;
  siteName: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onNavigate: (page: PageName, slug?: string) => void;
}

const NAV_ITEMS: { page: PageName; label: string }[] = [
  { page: 'home', label: 'الرئيسية' },
  { page: 'articles', label: 'المقالات' },
  { page: 'books', label: 'مكتبة الكتب' },
  { page: 'about', label: 'من نحن' },
  { page: 'contact', label: 'اتصل بنا' },
];

export function Header({
  route,
  siteName,
  isDark,
  onToggleTheme,
  onOpenSearch,
  onNavigate,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isNavActive = (page: PageName) => {
    if (page === 'articles' && route.page === 'article') return true;
    if (page === 'books' && route.page === 'book') return true;
    return route.page === page;
  };

  const handleLinkClick = (page: PageName) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 dark:bg-[#121212]/95 backdrop-blur border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="text-2xl font-bold font-editorial tracking-tight text-[#1A1F2C] dark:text-[#F4F1EA] hover:text-[#B8860B] dark:hover:text-[#D4A536] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {siteName}
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.page);
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleLinkClick(item.page)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#1A1F2C] dark:text-[#F4F1EA]'
                    : 'text-[#4A4E59] dark:text-[#B8B3A8] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 inset-x-0 h-[1.5px] bg-[#B8860B] dark:bg-[#D4A536]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search & theme affordances + mobile drawer toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="بحث في المقالات والكتب"
            className="w-10 h-10 flex items-center justify-center rounded-sm text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الداكن'}
            className="w-10 h-10 flex items-center justify-center rounded-sm text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="فتح القائمة"
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-sm text-[#1A1F2C] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#222226] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="md:hidden border-t border-[#E6E2D8] dark:border-[#2E2D2A] bg-[#FAF9F6] dark:bg-[#121212] px-5 py-4 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.page);
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleLinkClick(item.page)}
                className={`w-full text-right py-3 px-2 text-base font-medium border-b border-[#EFECE4] dark:border-[#242320] last:border-none cursor-pointer ${
                  active
                    ? 'text-[#B8860B] dark:text-[#D4A536]'
                    : 'text-[#1A1F2C] dark:text-[#F4F1EA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
