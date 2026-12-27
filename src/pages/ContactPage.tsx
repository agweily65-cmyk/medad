import { useState, type FormEvent } from 'react';
import { Check, Clock, Mail, MapPin } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { SiteSettings } from '../types';
import { db, formatArabicDate, handleFirestoreError, OperationType } from '../lib/firebase';

interface ContactPageProps {
  settings: SiteSettings;
}

export function ContactPage({ settings }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      setStatus('error');
      setFeedback('يرجى إدخال اسمك الكامل.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setStatus('error');
      setFeedback('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (cleanSubject.length < 3) {
      setStatus('error');
      setFeedback('يرجى كتابة موضوع الرسالة.');
      return;
    }
    if (cleanMessage.length < 10) {
      setStatus('error');
      setFeedback('يرجى كتابة تفاصيل رسالتك (١٠ أحرف على الأقل).');
      return;
    }

    setStatus('loading');
    setFeedback('');
    const messageId = `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    try {
      await setDoc(doc(db, 'contact_messages', messageId), {
        name: cleanName.slice(0, 100),
        email: cleanEmail.slice(0, 160),
        subject: cleanSubject.slice(0, 160),
        message: cleanMessage.slice(0, 3000),
        status: 'unread',
        displayDate: formatArabicDate(),
        createdAt: serverTimestamp(),
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setStatus('success');
      setFeedback('وصلت رسالتك إلى فريق التحرير بنجاح. سنتواصل معك عبر بريدك الإلكتروني قريباً.');
    } catch (err) {
      setStatus('error');
      setFeedback('تعذّر إرسال الرسالة حالياً. يرجى المحاولة مجدداً أو مراسلتنا مباشرة عبر البريد.');
      try {
        handleFirestoreError(err, OperationType.CREATE, `contact_messages/${messageId}`);
      } catch {
        // Logged cleanly
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <header className="max-w-2xl mb-14">
        <p className="text-xs font-medium text-[#B8860B] dark:text-[#D4A536] mb-3">
          اتصل بنا
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-4">
          يسعدنا تواصلك مع هيئة التحرير
        </h1>
        <p className="text-base font-editorial leading-relaxed text-[#4A4E59] dark:text-[#C8C4BA]">
          سواء كان لديك اقتراح لمقال، أو مراجعة كتاب، أو استفسار إعلاني، أو بلاغ يتعلق بحقوق الملكية الفكرية، يمكنك مراسلتنا مباشرة من خلال النموذج التالي.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Form */}
        <div className="lg:col-span-7">
          {status === 'success' ? (
            <div className="p-8 bg-[#F4F1EA] dark:bg-[#1A1A1D] border border-[#1B4332]/30 dark:border-[#2D6A4F]/50 space-y-4">
              <div className="inline-flex items-center gap-2 text-[#1B4332] dark:text-[#9FD5B9] font-semibold">
                <Check className="w-5 h-5" />
                <span>تم استلام رسالتك</span>
              </div>
              <p className="text-sm font-editorial leading-relaxed text-[#2F333E] dark:text-[#D6D2C9]">
                {feedback}
              </p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="text-sm underline underline-offset-4 text-[#1A1F2C] dark:text-[#F4F1EA] cursor-pointer"
              >
                إرسال رسالة أخرى
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1.5">
                    الاسم الكامل
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="أحمد محمد"
                    className="w-full px-4 py-3 text-sm bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] focus:outline-none focus:border-[#B8860B] rounded-sm"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1.5">
                    البريد الإلكتروني
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-4 py-3 text-sm bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] focus:outline-none focus:border-[#B8860B] rounded-sm text-left"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1.5">
                  موضوع الرسالة
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="مثال: مقترح نشر مقال أو استفسار عن مراجعة كتاب"
                  className="w-full px-4 py-3 text-sm bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] focus:outline-none focus:border-[#B8860B] rounded-sm"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#4A4E59] dark:text-[#C8C4BA] mb-1.5">
                  نص الرسالة
                </label>
                <textarea
                  id="contact-message"
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="اكتب رسالتك هنا بكل وضوح..."
                  className="w-full px-4 py-3 text-sm bg-[#FFFFFF] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] text-[#1A1F2C] dark:text-[#F4F1EA] focus:outline-none focus:border-[#B8860B] rounded-sm resize-y"
                />
              </div>

              {status === 'error' && (
                <p className="text-xs text-[#9A3412] dark:text-[#F29E79]">{feedback}</p>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="px-8 py-3 text-sm font-medium bg-[#1A1F2C] dark:bg-[#F4F1EA] text-[#FAF9F6] dark:text-[#121212] hover:bg-[#B8860B] dark:hover:bg-[#D4A536] transition-colors disabled:opacity-60 rounded-sm cursor-pointer"
              >
                {status === 'loading' ? 'جارٍ الإرسال...' : 'إرسال الرسالة'}
              </button>
            </form>
          )}
        </div>

        {/* Editable Contact Info */}
        <aside className="lg:col-span-5 space-y-6 bg-[#F4F1EA] dark:bg-[#1A1A1D] border border-[#E6E2D8] dark:border-[#2E2D2A] p-8 h-fit">
          <h2 className="text-lg font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] pb-3 border-b border-[#E6E2D8] dark:border-[#2E2D2A]">
            بيانات التواصل الرسمية
          </h2>

          <div className="space-y-5 text-sm">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#B8860B] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-0.5">البريد الإلكتروني</p>
                <p dir="ltr" className="font-medium text-right text-[#1A1F2C] dark:text-[#F4F1EA]">
                  {settings.contactEmail}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#B8860B] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-0.5">النطاق والمقر التحريري</p>
                <p className="text-[#1A1F2C] dark:text-[#F4F1EA]">{settings.location}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#B8860B] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#6B707B] dark:text-[#989388] mb-0.5">موعد الاستجابة</p>
                <p className="text-[#1A1F2C] dark:text-[#F4F1EA]">{settings.responseTime}</p>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#6B707B] dark:text-[#989388] pt-4 border-t border-[#E6E2D8] dark:border-[#2E2D2A]">
            لإشعارات حقوق الملكية الفكرية (DMCA)، يُرجى تضمين عنوان «DMCA» في موضوع الرسالة ورابط المحتوى المعني.
          </p>
        </aside>
      </div>
    </div>
  );
}
