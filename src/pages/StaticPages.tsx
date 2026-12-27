import { EDITORIAL_TEAM } from '../data/defaults';
import type { SiteSettings } from '../types';

interface PolicyPageProps {
  settings: SiteSettings;
}

export function AboutPage({ settings }: PolicyPageProps) {
  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-14">
      <header className="space-y-4 border-b border-[#E6E2D8] dark:border-[#2E2D2A] pb-10">
        <p className="text-xs font-medium text-[#B8860B] dark:text-[#D4A536]">من نحن</p>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
          رؤية {settings.siteName}: مساحة هادئة للفكر العربي الرصين
        </h1>
        <p className="text-lg font-editorial leading-[1.9] text-[#4A4E59] dark:text-[#C8C4BA]">
          {settings.editorialNote}
        </p>
      </header>

      <section className="space-y-5 font-editorial text-lg leading-[1.95] text-[#23262F] dark:text-[#DDD9D0]">
        <h2 className="text-2xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
          لماذا أنشأنا هذه المنصة؟
        </h2>
        <p>
          في زمن تتسابق فيه المنصات الرقمية نحو العناوين المثيرة والمحتوى المتكرر، وُلدت «{settings.siteName}» لتقدّم للقارئ العربي تجربة تحريرية مختلفة تحتفي بالعمق، والوضوح، واحترام الوقت. نحن نكتب في التقنية والذكاء الاصطناعي، وتطوير الذات، وريادة الأعمال، والأدب والثقافة، والتاريخ بعقلية بحثية تجمع بين الدقة وسلاسة اللغة.
        </p>
        <p>
          يخضع كل مقال ومراجعة كتاب في المنصة لمسار تحريري يشمل التحقق من المعلومات، وصياغة العناوين بوضوح دون تضليل، ومراجعة اللغة العربية، وإتاحة بيانات الكاتب وتاريخ النشر والتحديث بشفافية كاملة.
        </p>
      </section>

      <section className="pt-8 border-t border-[#E6E2D8] dark:border-[#2E2D2A]">
        <h2 className="text-2xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA] mb-8">
          هيئة التحرير
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {EDITORIAL_TEAM.map((member) => (
            <div key={member.name} className="pb-6 border-b border-[#ECE8DF] dark:border-[#262523]">
              <h3 className="text-lg font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
                {member.name}
              </h3>
              <p className="text-xs font-medium text-[#B8860B] dark:text-[#D4A536] mt-1 mb-2.5">
                {member.role}
              </p>
              <p className="text-sm leading-relaxed text-[#4A4E59] dark:text-[#C8C4BA]">
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function PrivacyPolicyPage({ settings }: PolicyPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-8">
      <header className="border-b border-[#E6E2D8] dark:border-[#2E2D2A] pb-8 space-y-3">
        <p className="text-xs font-medium text-[#B8860B] dark:text-[#D4A536]">السياسات القانونية</p>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
          سياسة الخصوصية
        </h1>
        <p className="text-xs text-[#6B707B] dark:text-[#989388]">آخر تحديث: ديسمبر ٢٠٢٦</p>
      </header>

      <div className="article-prose font-editorial text-base sm:text-[17px] text-[#23262F] dark:text-[#DDD9D0]">
        <p>
          تُولي منصة «{settings.siteName}» أهمية قصوى لخصوصية زوارها وقرائها. توضح هذه الوثيقة أنواع المعلومات التي قد يتم جمعها أو تسجيلها عند استخدامك للموقع، وكيف نتعامل معها ونحميها وفق أفضل الممارسات العالمية ومتطلبات الشفافية الرقمية.
        </p>

        <h2>١. ملفات السجل (Log Files)</h2>
        <p>
          تتبع منصتنا الإجراء المعياري لاستخدام ملفات السجل، وتشمل بيانات غير مرتبطة بهوية شخصية مثل نوع المتصفح، ومزود خدمة الإنترنت، وتاريخ ووقت الزيارة، والصفحات المُتصفّحة. تُستخدم هذه البيانات فقط لتحليل الأداء الفني وتحسين جودة القراءة.
        </p>

        <h2>٢. ملفات تعريف الارتباط (Cookies)</h2>
        <p>
          نستخدم ملفات تعريف الارتباط والتخزين المحلي لحفظ تفضيلات القارئ مثل الوضع النهاري أو الداكن وحجم خط القراءة وموافقة ملفات الارتباط. يمكنك تعطيل ملفات تعريف الارتباط في أي وقت عبر إعدادات المتصفح الخاص بك.
        </p>

        <h2>٣. إعلانات الطرف الثالث وخدمة Google AdSense</h2>
        <p>
          قد نستخدم خدمة Google AdSense ومورّدين معتمدين من جهات خارجية لعرض الإعلانات على صفحات الموقع. تستخدم شركة Google ملفات تعريف ارتباط خاصة (مثل ملف تعريف الارتباط DART) لعرض إعلانات للزوار بناءً على زياراتهم لموقعنا ومواقع أخرى على الإنترنت.
        </p>
        <ul>
          <li>
            يحق للمستخدمين إلغاء الاشتراك في استخدام الإعلانات المخصّصة من خلال زيارة{' '}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 text-[#B8860B] dark:text-[#D4A536]"
            >
              إعدادات إعلانات Google
            </a>
            .
          </li>
          <li>
            يمكنك أيضاً الاطلاع على كيفية استخدام Google للبيانات عبر سياسة الخصوصية لشبكة إعلانات ومحتوى Google الرسمية.
          </li>
          <li>
            لا تتحكم منصة «{settings.siteName}» في ملفات تعريف الارتباط التي يستخدمها معلنو الطرف الثالث، لذا ننصح بمراجعة سياسات الخصوصية الخاصة بكل مزود خدمة.
          </li>
        </ul>

        <h2>٤. البيانات المقدّمة طوعاً</h2>
        <p>
          عند الاشتراك في النشرة البريدية أو مراسلتنا عبر نموذج «اتصل بنا»، فإنك تزودنا باسمك أو بريدك الإلكتروني طوعاً. تُحفظ هذه البيانات في قواعد بيانات معزولة لا يمكن الوصول إليها إلا من قبل إدارة المنصة لأغراض الرد أو إرسال النشرة البريدية، ولا نقوم ببيعها أو تأجيرها لأي جهة خارجية. أما التعليقات المنشورة فلا تعرض البريد الإلكتروني للعامة مطلقاً.
        </p>

        <h2>٥. حقوق المستخدم والتواصل معنا</h2>
        <p>
          يحق لك طلب الاطلاع على بياناتك الشخصية المسجلة لدينا أو تعديلها أو حذفها نهائياً عبر مراسلتنا على البريد الإلكتروني:{' '}
          <span dir="ltr" className="font-semibold">{settings.contactEmail}</span>.
        </p>
      </div>
    </div>
  );
}

export function TermsPage({ settings }: PolicyPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-8">
      <header className="border-b border-[#E6E2D8] dark:border-[#2E2D2A] pb-8 space-y-3">
        <p className="text-xs font-medium text-[#B8860B] dark:text-[#D4A536]">السياسات القانونية</p>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
          شروط الاستخدام
        </h1>
        <p className="text-xs text-[#6B707B] dark:text-[#989388]">آخر تحديث: ديسمبر ٢٠٢٦</p>
      </header>

      <div className="article-prose font-editorial text-base sm:text-[17px] text-[#23262F] dark:text-[#DDD9D0]">
        <p>
          بدخولك وتصفحك لمنصة «{settings.siteName}»، فإنك توافق على الالتزام بشروط الاستخدام الموضحة أدناه وبجميع القوانين والأنظمة المعمول بها. في حال عدم موافقتك على أي بند، يُرجى التوقف عن استخدام الموقع.
        </p>

        <h2>١. حقوق الملكية الفكرية</h2>
        <p>
          جميع المقالات التحريرية والمراجعات النقدية والتصاميم البصرية المنشورة في «{settings.siteName}» محمية بموجب قوانين الملكية الفكرية. يُسمح بالاقتباس الجزئي المحدود بشرط الإشارة الصريحة للمصدر مع رابط مباشر للمقال الأصلي، ويُمنع إعادة النشر الكامل دون إذن كتابي مسبق.
        </p>

        <h2>٢. الاستخدام المقبول وسياسة التعليقات</h2>
        <ul>
          <li>يُمنع نشر تعليقات تتضمن إساءة أو خطاب كراهية أو روابط ترويجية عشوائية أو انتهاكاً لخصوصية الآخرين.</li>
          <li>تحتفظ هيئة التحرير بالحق الكامل في مراجعة التعليقات واعتمادها أو رفضها أو حذفها دون إشعار مسبق.</li>
          <li>يُحظر محاولة الإضرار بأمن المنصة أو استخراج محتواها آلياً بطرق تخالف ملف robots.txt.</li>
        </ul>

        <h2>٣. الروابط الخارجية والإعلانات</h2>
        <p>
          قد تتضمن المقالات روابط لمواقع ومصادر خارجية أو وحدات إعلانية تابعة لطرف ثالث (مثل Google AdSense). لا نتحمل مسؤولية محتوى أو سياسات تلك المواقع الخارجية.
        </p>

        <h2>٤. حدود المسؤولية وتعديل الشروط</h2>
        <p>
          تُقدّم المواد المنشورة لأغراض معرفية وثقافية عامة، ولا تشكّل استشارة قانونية أو طبية أو استثمارية متخصصة. نحتفظ بحق تحديث هذه الشروط عند الحاجة، ويُعد استمرار استخدامك للمنصة بعد التحديث موافقة ضمنية عليها.
        </p>
      </div>
    </div>
  );
}

export function DmcaPage({ settings }: PolicyPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-8">
      <header className="border-b border-[#E6E2D8] dark:border-[#2E2D2A] pb-8 space-y-3">
        <p className="text-xs font-medium text-[#B8860B] dark:text-[#D4A536]">السياسات القانونية وحماية الحقوق</p>
        <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[#1A1F2C] dark:text-[#F4F1EA]">
          إخلاء المسؤولية وحقوق الملكية (DMCA)
        </h1>
        <p className="text-xs text-[#6B707B] dark:text-[#989388]">آخر تحديث: ديسمبر ٢٠٢٦</p>
      </header>

      <div className="article-prose font-editorial text-base sm:text-[17px] text-[#23262F] dark:text-[#DDD9D0]">
        <h2>١. طبيعة المحتوى في قسم مكتبة الكتب</h2>
        <p>
          تلتزم منصة «{settings.siteName}» التزاماً كاملاً باحترام حقوق المؤلفين ودور النشر. يقتصر قسم «مكتبة الكتب والمراجعات» على نشر المراجعات النقدية الأصلية التي يكتبها محررونا، والاقتباسات القصيرة الموثّقة ضمن حدود الاستخدام العادل، وبطاقات القراءة التعريفية للكتب.
        </p>
        <p>
          لا تستضيف منصتنا أي ملفات كتب محمية بحقوق الطبع والنشر بغرض التحميل المجاني غير المرخّص. وأي نص يُذكر ضمن بطاقة القراءة يتعلق إما بأعمال من الملك العام التاريخي أو بملخصات تحريرية أصلية من إعداد فريق المنصة.
        </p>

        <h2>٢. إجراءات الإبلاغ عن انتهاك حقوق الملكية (DMCA Takedown)</h2>
        <p>
          إذا كنت مالكاً لحقوق نشر أو وكيلاً معتمداً ورأيت أن أي مادة أو اقتباس أو عنوان على المنصة يشكّل مساساً بحقوقك، يُرجى إرسال إشعار مكتوب إلى البريد الإلكتروني:{' '}
          <span dir="ltr" className="font-semibold">{settings.contactEmail}</span> متضمناً ما يلي:
        </p>
        <ul>
          <li>اسمك الكامل وصفتك القانونية وبيانات التواصل الرسمية معك.</li>
          <li>وصف العمل المحمي بحقوق الطبع والنشر.</li>
          <li>الرابط الدقيق للمادة محل الاعتراض داخل منصة «{settings.siteName}».</li>
          <li>إقرار بحسن نية يفيد بأن الاستخدام المبلَّغ عنه غير مصرح به من مالك الحقوق.</li>
        </ul>

        <p>
          تلتزم هيئة التحرير بمراجعة جميع إشعارات الملكية الفكرية والتعامل معها بجدية وسرعة خلال ٤٨ ساعة عمل، وإزالة أو تعديل أي مادة يثبت تعارضها مع حقوق النشر فوراً.
        </p>

        <h2>٣. إخلاء المسؤولية العام</h2>
        <p>
          الآراء الواردة في المقالات والمراجعات تعبّر عن وجهة نظر كُتّابها، وتسعى المنصة دائماً إلى تحري الدقة العلمية والموضوعية، مع عدم تقديم أي ضمانات مطلقة بشأن خلو المعلومات من أخطاء مطبعية أو تقادم بيانات خارجية مع مرور الوقت.
        </p>
      </div>
    </div>
  );
}
