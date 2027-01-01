# دليل تحسين محركات البحث (SEO) والسرعة — موقع نور الحياة

تم تنفيذ التحسينات التقنية داخل المستودع لرفع سرعة التحميل وقابلية الفهرسة في Google، وتُعدّ هذه الصفحة دليلك للخطوات التي تحتاج تنفيذها خارج الكود (خصوصاً داخل **Google Search Console**) لتعزيز ظهور الموقع تدريجياً في نتائج البحث.

> **تنويه مهم:** لا توجد أي طريقة تقنية تضمن الترتيب رقم 1 دائماً على جوجل؛ الترتيب يعتمد على سرعة الموقع، جودة المحتوى، توافقه مع الجوال، استقرار النطاق، وعدد/جودة الروابط الخارجية (Backlinks) وتفاعل الزوار.

---

## 1. ما تم تنفيذه داخل المشروع

- **`robots.txt`**: إصلاح صيغة سطر `Sitemap:` ومنع فهرسة الملف الاحتياطي النصي `tmp_replacement_backup.txt` مع السماح بقراءة `noindex` في الصفحات المخفية.
- **`sitemap.xml`**: تحديث الخريطة بالكامل لتشمل **42 رابطاً** (الرئيسية، المصحف، القرّاء، الأذكار وأقسامها، مواقيت الصلاة، السبحة، قصص الأنبياء، رمضان، العيد، من نحن، وجميع الـ 29 قارئاً الظاهرين بدون الصفحة المكررة).
- **`vercel.json`**:
  - تفعيل تخزين مؤقت (Cache-Control) طويل للصور وملفات CSS/JS وسريع لملفات `data/*.json`.
  - إضافة رؤوس أمان وأداء (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
  - إضافة `X-Robots-Tag: noindex` على `/admin.html` والصفحة المكررة `/scholars/ajam/ajam.html`.
- **`manifest.json` وأيقونات التطبيق**: إنشاء أيقونات محسّنة (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`) وصورة مشاركة اجتماعية (`imges/og-image.jpg`).
- **البيانات المنظمة (JSON-LD Schema) ووسوم SEO**: إضافة `title` و`description` و`canonical` و`Open Graph` و`Twitter Cards` وبيانات `WebSite / Organization / CollectionPage / WebApplication / Person / BreadcrumbList` عبر جميع الصفحات العامة الـ 39، وتحديث قالب إضافة القرّاء الجدد في `admin.html`.
- **تحسين السرعة وإصلاح الأخطاء**:
  - ضغط `imges/logo.ico` من **264 KB** إلى **14.5 KB** (توفير ~94% على كل صفحة).
  - ضغط `imges/Youssef_Emara.jpg` من **501 KB** إلى **70.7 KB** (توفير ~86%).
  - إزالة روابط CSS المكسورة (404) لملف `css/pages-unified.css` غير الموجود من صفحات `prayer-times.html` و`ramadan.html` و`eid.html`.
  - إصلاح مسار `../../css/styles.css` في صفحتي الحصري والعجم القديمة، وإصلاح `type="image/x-icon"` في السبحة.
  - إضافة تحميل كسول (`loading="lazy"`) وأبعاد ثابتة (`width/height`) وأوصاف `alt` عربية دقيقة لجميع صور القرّاء في الرئيسية و`js/dynamic-content.js`.
  - منع توقف تحميل مواقيت الصلاة في الرئيسية 4 ثوانٍ بانتظار الـ GPS؛ تُعرض الآن فوراً من الكاش/الإحداثيات الافتراضية ثم تتحدث بالخلفية.
  - إصلاح خطأ JavaScript (`TypeError`) الذي كان يظهر في صفحات لا تحتوي على عنصر الدعاء مثل `tasbeeh.html` و`aboutme.html`.
  - إضافة `defer` لملفات السكربت في الرئيسية، وتحديث روابط القرّاء الثابتة في `index.html` لتشمل جميع الـ 29 قارئاً وتستبدل رابط العجم المكرر بـ `scholars/ajm/ajm.html`.
  - إضافة `<h1>` دلالية نظيفة (`.sr-only`) في الصفحات التي كانت تخلو من `<h1>`.

---

## 2. خطواتك الآن في Google Search Console (`search.google.com`)

1. ادخل إلى [Google Search Console](https://search.google.com/search-console) وتأكد أن الموقع مُثبّت بالنطاق الرسمي **`https://app-nouralhayat.vercel.app`** (وليس فقط رابط `vercel.app`).
   - إذا لم يكن مثبتاً كـ Domain أو URL Prefix على `https://app-nouralhayat.vercel.app`، فملف التحقق `google70c7628c98ca6a58.html` ووسم الميتا موجودان بالفعل في المشروع.
2. من القائمة الجانبية ادخل إلى **Sitemaps (خرائط الموقع)** وأرسل:
   ```
   https://app-nouralhayat.vercel.app/sitemap.xml
   ```
3. استخدم **URL Inspection (فحص عنوان URL)** لطلب فهرسة (Request Indexing) لأهم الصفحات بعد النشر:
   - `https://app-nouralhayat.vercel.app/`
   - `https://app-nouralhayat.vercel.app/%D8%A7%D9%84%D9%85%D8%B5%D8%AD%D9%81/quran.html`
   - `https://app-nouralhayat.vercel.app/reciters.html`
   - `https://app-nouralhayat.vercel.app/zekr/azkar.html`
   - `https://app-nouralhayat.vercel.app/prayer-times.html`
   - `https://app-nouralhayat.vercel.app/tasbeeh/tasbeeh.html`
   - `https://app-nouralhayat.vercel.app/prophets.html`
4. راقب تبويب **Core Web Vitals (مؤشرات أداء الويب الأساسية)** و**Indexing -> Pages** بعد أسبوع إلى أسبوعين، وأصلح أي صفحة يبلغ عنها جوجل كغير مفهرسة أو بطيئة.

---

## 3. نصائح إضافية لتصدر النتائج بمرور الوقت

- **توحيد النطاق:** إذا كان لديك رابط `quran-two-mocha.vercel.app` ظاهر في جوجل، اجعله يحوّل (301 Redirect) من إعدادات Vercel Domains إلى `app-nouralhayat.vercel.app` حتى لا يتشتت الترتيب بين رابطين. (كما يُنصح مستقبلاً بالانتقال إلى نطاق مدفوع قصير مثل `.com` أو `.net` إن أمكن لأنه يعطي ثقة أعلى من النطاقات الفرعية المجانية).
- **بناء الروابط الخارجية (Backlinks):** شارك رابط الموقع في قنواتك على تلجرام وواتساب وفيسبوك وتيك توك ومجتمعات التقنية والإسلاميات. الروابط الحقيقية من مواقع وحسابات نشطة هي أكبر عامل بعد المحتوى.
- **تحديث `sitemap.xml` عند إضافة قارئ جديد:** أضف رابط `<url>` جديد داخل `sitemap.xml` كلما أضفت قارئاً جديداً من لوحة التحكم.
- **تنظيف الصور غير المستخدمة (اختياري):** توجد 3 صور غير مستخدمة حالياً داخل مجلد `imges/` وتزيد حجم المستودع بأكثر من 3 ميجابايت:
  - `imges/site-logo.png` (2.5 MB)
  - `imges/HITU.jpg` (273 KB)
  - `imges/الكلية.jpg` (210 KB)
  يمكنك حذفها إذا لم تعد بحاجة إليها.
- **اختبار السرعة:** بعد نشر التعديلات على Vercel، اختبر الموقع عبر [PageSpeed Insights](https://pagespeed.web.dev/) للتأكد من نتائج الأداء وSEO وإمكانية الوصول.
