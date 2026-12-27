import { useEffect, useState } from 'react';

interface CookieBannerProps {
  onNavigatePrivacy: () => void;
}

const STORAGE_KEY = 'midad-cookie-consent-v1';

export function CookieBanner({ onNavigatePrivacy }: CookieBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const timer = window.setTimeout(() => setVisible(true), 2200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  if (!visible) return null;

  const handleChoice = (value: 'accepted' | 'essential') => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="إشعار ملفات تعريف الارتباط"
      className="fixed bottom-0 inset-x-0 z-40 bg-[#FAF9F6]/95 dark:bg-[#18181B]/95 backdrop-blur border-t border-[#E6E2D8] dark:border-[#2E2D2A] px-4 py-3"
    >
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="text-xs leading-relaxed text-[#4A4E59] dark:text-[#C8C4BA]">
          نستخدم ملفات تعريف الارتباط لتحسين تجربة القراءة وعرض محتوى وإعلانات متوافقة مع سياسات الخصوصية. يمكنك الاطلاع على{' '}
          <button
            type="button"
            onClick={onNavigatePrivacy}
            className="underline underline-offset-4 text-[#1A1F2C] dark:text-[#F4F1EA] hover:text-[#B8860B] cursor-pointer"
          >
            سياسة الخصوصية
          </button>
          .
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleChoice('essential')}
            className="px-3 py-1.5 text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] hover:text-[#1A1F2C] dark:hover:text-[#F4F1EA] whitespace-nowrap cursor-pointer"
          >
            الأساسية فقط
          </button>
          <button
            type="button"
            onClick={() => handleChoice('accepted')}
            className="px-4 py-1.5 text-xs font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] rounded-sm hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            موافق
          </button>
        </div>
      </div>
    </div>
  );
}
