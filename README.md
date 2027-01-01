# LEITH — The Eternal Legacy
## التشغيل
فك الـ ZIP وافتح index.html. بيشتغل من غير Supabase ويحفظ على الجهاز.
## إعداد المزامنة
1. اعمل مشروع على supabase.com (أو استخدم مشروعك).
2. SQL Editor: شغّل محتوى supabase.sql مرة واحدة (جدول جديد، مش بيلمس leith_state).
3. Project Settings ثم API: انسخ Project URL و anon / publishable key في config.js.
4. Authentication: فعّل Email، وحط رابط موقعك في Site URL.
5. ارفع كل الملفات على GitHub Pages، وافتح نفس الرابط على الكمبيوتر والموبايل وسجّل دخول.

الموقع ثابت من غير build، فمفيش Environment Variables؛ config.js مكانها.
المفتاح العام مصمم يبقى ظاهر، والحماية من RLS. ممنوع تحط service_role.
## حدود
- لو عدّلت من جهازين قبل المزامنة، هيسألك تختار نسخة واحدة (مفيش دمج).
- أول فتح للموقع محتاج إنترنت؛ مفيش وضع أوفلاين كامل (service worker).
- صدّر نسخة احتياطية باستمرار.
