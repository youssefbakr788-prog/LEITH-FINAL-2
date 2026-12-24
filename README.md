# LEITH V9 — SOVEREIGN
Ancient Heritage · Future Intelligence | Personal Life OS

## ابدأ هنا — رفع آمن على GitHub
1. افتح الموقع القديم من نفس المتصفح الذي استخدمتَه. من نافذة **مزامنة البيانات** اختر تصدير النسخة الشاملة (التطبيق والأكاديمية). احفظ JSON في مكان خاص. لو استخدمت صور V9 لاحقًا، صدّرها منفصلة من Command Settings.
2. فك ضغط هذه الحزمة. ارفع كل الملفات والمجلدات داخلها إلى فرع اختبار جديد في المستودع الحالي (مثل sovereign-v9)، وليس فوق الفرع المنشور مباشرةً. لا ترفع أي JSON خاص أو مفاتيح سرية.
3. اختبر عبر GitHub Pages أو خادم HTTPS/localhost. لا تفتح index.html بالنقر المزدوج لتجربة 3D والطريقة غير المتصلة؛ file:// لا يدعم جميع عمليات ES modules/GLB.
4. عند الانتقال إلى نفس رابط الموقع الأصلي (نفس origin ونفس متصفح/ملف تعريف Chrome)، يبقى مفتاح تخزين التطبيق كما هو. رابط/متصفح مختلف يحتاج استيراد نسخة أو تنزيلًا سحابيًا واعيًا. لا تمسح بيانات الموقع.
5. أوقف تشغيل النسخ القديمة على كل الأجهزة قبل استخدام مزامنة V9. النسخ الأقدم قد تستبدل بيانات أحدث. إذا ظهر تعارض، صدّر النسختين، ثم قرر أيهما تستعيد؛ لا يوجد دمج تلقائي لكل حقل.
6. استورد ملف LEITH-V9-PRIVATE-PROFILE.json المنفصل من Personal Profile داخل LEITH. بياناته ليست في حزمة GitHub؛ تواريخ الخطوبة والجيش والزواج أهداف قابلة للتعديل وليست أحداثًا مؤكدة.

## مزامنة آمنة — المشروع الحالي
- لم نبدّل المشروع أو مفتاح التخزين أو إصدار الحزمة الداخلية: leith_heritage_v4_state، leith_biomed_academy_v4، leith-v4-state/version 4. إضافات V9 في sentinel.sovereign.
- المشروع الحالي LEITH-CORPORATION (lnwkjmqjmixzrtfeigqk) ظهر ACTIVE_HEALTHY في قائمة Supabase. استعلاما فحص الجداول والسياسات انتهيا بمهلة اتصال؛ لم نغيّر قاعدة البيانات، ولم نتحقق من RLS الحية أو كتابة/قراءة حقيقية عبر جهازين.
- قبل تفعيل المزامنة: تأكد من أن جدول leith_cloud_state_v4 يحتوي على user_id, data, revision, updated_at، وأن RLS مفعّل بسياسات ownership للمستخدم المصادق عليه (SELECT/INSERT/UPDATE)، وأن anon لا يمكنه الوصول إلى صفوف المستخدمين. تأكد من إعداد Redirect URLs الخاص بالموقع المنشور.
- سجّل الدخول على جهازك الأساسي، صدّر نسخة شاملة، افحص وجود نسخة سحابية. إن كانت النسخة المحلية هي المرجع الصحيح، ارفعها بعد مراجعة التأكيد. لا ترفع نسخة فارغة فوق نسخة سحابية مهمة. على الجهاز الثاني صدّر محليًا ثم نزّل نسخة السحابة. بعد اعتماد النسخة يدويًا فعّل auto sync على كل جهاز.
- التحديث التلقائي يتطلب رقم إصدار سحابي معتمدًا سابقًا على نفس الجهاز ويستخدم شرط revision عند التحديث. إذا تغيّر الرقم، يتوقف التلقائي بدل الكتابة فوق نسخة جهاز آخر. هذا ليس دمجًا مباشرًا ولا ضمانًا مطلقًا ضد تضارب استخدام نسخ قديمة.
- النسخ الاحتياطية: تصدير واستيراد التطبيق والأكاديمية بالتنسيق القديم، وحفظ النسخة المحلية قبل الاستبدال، ونسخ استرجاع يومية محلية (آخر 14 يومًا مسجلًا، يتم تحديث لقطة اليوم بعد الحفظ). صدّر بانتظام خارج المتصفح.
- الصور في IndexedDB محليًا فقط. Command Settings → نسخ الصور الخاصة / استعادة الصور. لا تدخل النسخة السحابية أو تصدير التطبيق؛ لا ترفعها على GitHub. حد 8MB للصورة و50MB لمجموع تصدير الصور. لا يوجد تشفير محلي أو PIN أو تخزين سحابي للصور.
- Google Hub بقي بالملف والإعدادات الأصلية. OAuth والاتصال السحابي والـ CDN تحتاج الإنترنت؛ لم نختبرها بحساب Google الحقيقي.
- الموقع العام لا يعد خزنة خاصة: لا تُدخل بيانات على أجهزة مشتركة، ولا تنشر ملف تعريفك أو النسخ الاحتياطية. لا تستخدم service_role/secret keys في HTML.

## الجديد
- هوية سينمائية مصرية/إسلامية مستقبلية وألوان أزرق، أسود، سيلفر وبرجاندي. Command / Focus / Army / Lite.
- Personal Profile، 7 رتب تطوير شخصية لأربع إدارات (NOOR بدون نقاط)، Life Timeline، Sentinel Briefing محلي، Time Capital 1440 دقيقة، Brain Dump، مراجعات، Vision Board، ذكريات، تحديات، ترتيب مجموعات الكروت، لون التفاعل، Heritage، ونسخ يومية.
- ATLAS: GLB حقيقي (462 جزءًا تشريحيًا)، دوران باللمس، عرض أمام/خلف/جانب، اختيار جزء ومجموعة، أسماء تشريحية إنجليزية وعربية للمجموعات العامة، أمثلة عامة للتمارين، ربط بسجل التمرين، أوزان وتكرارات، مقارنة قياسات محفوظة، الطاقة، الصور المحلية.
- IDRIS: 10 عقد مهارات أولية قابلة للتقدم، ملاحظات واختبارات تحقق ذاتي، مسار مهني، Innovation Lab، نموذج WebGL هندسي مبسط لجهاز مراقبة مع تفكيك ودوران وضغط المكونات. ليس ملف مصنّع أو دليل صيانة. BIOMED ACADEMY الأصلية بقيت كما هي.
- RIZQ: أهداف ادخار قابلة للتعديل، تقدير حسابي للمدة، سجل أفكار ومشروعات. NOOR: مسبحة وسجل مراجعة القرآن بالإضافة للوظائف الأصلية.
- وظائف V8 موجودة: Life Wheel، Mood Radar، Sleep Radar، Hydration، Calendar، Reading Tracker، العادات، الأهداف، تحكم الكروت، والمساعد المحلي.
- تثبيت PWA وتخزين app shell وGLB بعد أول تحميل ناجح على HTTPS أو localhost. لا ضمان للعمل الكامل Offline في أول زيارة أو بعد حذف ذاكرة المتصفح.
- لا يوجد تجسيد جلدي حقيقي/مسح شخصي، ولا روبوتات AI مستقلة أو تحكم فعلي ببرامج الكمبيوتر. الصقر والزجاجة والخزائن والفوانيس رسومات ذات طبقات وإضاءة/تحريك وليست كلها GLB. نموذج IDRIS تعليمي مبسط. لا توجد موسيقى مضافة. استهداف سلاسة الحركة مع Lite؛ لم نقس 60 FPS على هاتفك أو جهازك الحقيقي.
- بياناتك الحقيقية لا تُختلق. لا يوجد تشخيص أو نصائح طبية فردية. لا يوجد جدول أجهزة طبية مكتمل بمائتي درس جديد كامل؛ المنهج القديم والمهارات الأولية محفوظان.

## الملفات
index.html + style.css + app.js + cloud.js + heritage.js + visual.* + obsidian.* + realism.* + sentinel.* + sovereign.* + body3d.js + device3d.js + recovery.js + sw.js + manifest.webmanifest + biomed-academy.html + google.html + assets/ + vendor/. راجع TEST-REPORT.md للنتائج الفعلية.

## Licenses
- assets/muscles.glb — Z-Anatomy contributors, derived from BodyParts3D © DBCLS, CC BY-SA 4.0. Unchanged V8 bundled asset. SHA256: b2bd504021bc433e0486261fd45ab72d504464cbb5013cefeb03d8a68d281d5c. Source https://github.com/dev-christianmendes/anatomia_humana_3d/blob/main/frontend/public/models/z-anatomy-muscles.glb ; see assets/muscles-LICENSE.json. Original source https://github.com/Z-Anatomy/Models-of-human-anatomy ; license https://creativecommons.org/licenses/by-sa/4.0/ .
- Three.js and meshoptimizer MIT; licenses in vendor/. Generated logo, falcon, bottle and architectural background are original visual assets for LEITH. Educational device geometry is authored for this project.
