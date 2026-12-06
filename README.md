# منصة الامتياز — المنصة السحابية متعددة الجهات

منصة تعليمية لتعليم اللغة العربية والتأسيس وتحفيظ القرآن، بإشراف الأستاذ أبوالفتوح خفاجة،
تتحول من صفحة واحدة داخل Claude إلى منصة سحابية تخدم عدة جهات (مدارس ومراكز) بعزل تام لبيانات كل جهة.

التقرير الفني الكامل وخطة المراحل: https://claude.ai/artifact/47E4iJNNgs5dEccaR2nC8u

## الحالة

| المرحلة | الحالة |
| --- | --- |
| 1. الفحص والتقرير | مكتملة |
| 2. اختيار البنية السحابية | مكتملة: Supabase + Cloudflare Pages |
| 3. تصميم النظام متعدد الجهات | معتمد |
| 4. التطوير | جارية: الجزء الأول (قاعدة البيانات) + الجزء الثاني (الواجهة والدخول والمحتوى) |
| 5–7. النقل والاختبار والتشغيل | لم تبدأ |

## هيكل المستودع

```
app/                          الواجهة (موقع ثابت بلا أدوات بناء، يُنشر على Cloudflare Pages)
  index.html  css/imtiyaz.css  css/app.css
  js/main.js   المسارات واللوحات: المدير العام، الجهة، الطالب، ولي الأمر
  js/quiz.js   عرض الاختبار وجمع الإجابات (التصحيح في الخادم)
  js/ui.js     الأدوات، الأيقونات، الأرقام الهندية
  js/sb.js     عميل Supabase       js/config.js  يُولَّد وقت النشر
scripts/
  build-config.mjs             أمر البناء على Cloudflare Pages
  extract-legacy-content.mjs   يستخرج الدروس والاختبارات من النسخة القديمة إلى ترحيل بذري
supabase/
  migrations/0001_init.sql     الجداول، الأدوار، قواعد العزل RLS، سجل العمليات
  migrations/0002_app_support.sql  الأقسام، التصحيح المطابق للمنصة الحالية، دوال الواجهة
  migrations/0003_seed_central_content.sql  ٩ أقسام و١٨ درساً و٢٤ اختباراً مركزياً
  migrations/0004_quiz_paper.sql  إخفاء مفاتيح الإجابات عن الطلاب
  functions/invite-member/     إضافة عضو بالاسم والبريد
  functions/redeem-card/       الدخول بكرت الباركود
  tests/supabase_shim.sql      محاكاة بيئة Supabase لتشغيل الاختبارات على PostgreSQL محلي
  tests/rls_isolation.sql      53 اختباراً للعزل والصلاحيات والتصحيح
legacy/index.html            نسخة احتياطية مطابقة من المنصة الحالية (مرجع للتصميم والوظائف، لا تُنشر)
.github/workflows/           تشغيل اختبارات العزل تلقائياً مع كل تعديل
.env.example                 أسماء متغيرات البيئة فقط، بدون قيم
```

## الأدوار

المدير العام · مدير الجهة · المشرف · المعلم · الطالب · ولي الأمر.
مصفوفة الصلاحيات الكاملة في التقرير، والتطبيق الفعلي لها في `supabase/migrations/0001_init.sql`.

## تشغيل اختبارات العزل محلياً

يحتاج PostgreSQL 16:

```bash
createdb t
psql -v ON_ERROR_STOP=1 -d t -f supabase/tests/supabase_shim.sql
for f in supabase/migrations/*.sql; do psql -v ON_ERROR_STOP=1 -d t -f "$f"; done
psql -v ON_ERROR_STOP=1 -d t -f supabase/tests/rls_isolation.sql   # آخر سطر: ALL TESTS PASSED
```

## المسارات

| الرابط | الصفحة |
| --- | --- |
| `/` | الدخول برمز على البريد، أو اختيار الجهة |
| `/admin` | لوحة المدير العام: الإحصاءات، الجهات، آخر العمليات، تصدير CSV |
| `/<جهة>` | لوحة الجهة حسب الدور: الأعضاء وكروت الدخول، الدروس، الاختبارات والنتائج، سجل العمليات، الإعدادات |
| `/<جهة>/lesson/<id>` · `/<جهة>/quiz/<id>` | الدرس · الاختبار |
| `/k#<رمز>` | الدخول بكرت الباركود |

## النشر (بعد الموافقة فقط)

1. **قاعدة البيانات:** SQL Editor في Supabase ← تشغيل ملفات `supabase/migrations` بالترتيب.
2. **دوال الخادم:** `supabase functions deploy invite-member` و `supabase functions deploy redeem-card --no-verify-jwt`.
3. **الدخول بالبريد:** Authentication ← Email: تفعيل Email OTP، وفي قالب الرسالة استخدام `{{ .Token }}` ليصل رمز من ٦ أرقام.
4. **الواجهة:** Cloudflare Pages ← ربط المستودع، أمر البناء `node scripts/build-config.mjs`، مجلد النشر `app`، ومتغيرا البيئة `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY`.
   - أو على **Cloudflare Workers** (المسار الافتراضي الجديد): الإعدادات في `wrangler.jsonc`. أمر البناء `node scripts/build-config.mjs`، وأمر النشر `npx wrangler deploy`، والمتغيران نفسهما في **Build variables**.
5. **رابط الموقع:** Authentication ← URL Configuration: ضع رابط Pages في Site URL.

## تطبيق الترحيل على Supabase

لا يُطبَّق إلا بموافقة صاحب المشروع. من لوحة Supabase: SQL Editor ← لصق كل ملف في
`supabase/migrations/` بالترتيب ← Run. بعدها يُعيَّن المدير العام الأول مرة واحدة:

```sql
update public.profiles set is_super_admin = true where email = 'بريد-المدير@example.com';
```

## الأمان

- لا كلمات مرور ولا مفاتيح في الكود. المفتاح السري `SUPABASE_SERVICE_ROLE_KEY` يُحفظ في إعدادات Supabase و Cloudflare فقط.
- كل جدول خاص بجهة محمي بقواعد RLS داخل قاعدة البيانات نفسها.
- الدرجات والنقاط تُحسب في الخادم؛ الطالب لا يرسل درجته.
- سجل العمليات يُكتب تلقائياً ولا يُعدَّل ولا يُحذف.
