# VidHub v3 — منصة فيديوهات مع إعلانات وتتبع كامل للأدمن

## المميزات
**للمستخدم:** تسجيل بتأكيد إيميل وكابتشا، تصنيفات وبحث وترتيب، فيديو مميز مثبّت، "كمّل مشاهدة" من نفس النقطة، مفضلة، إعجابات وتعليقات،
فيديوهات مشابهة وتشغيل تلقائي للتالي، مشاركة (واتساب/تيليجرام/نسخ رابط)، علامة "جديد"، تثبيت كتطبيق (PWA)، صفحتا الخصوصية والشروط.

**الإعلانات:** عشوائية دايماً من المفعّلين. أول نقرة تفتح إعلان (بعد رسالة توضيحية) والتانية تشغّل الفيديو.
تتحكم من اللوحة في: أقصى نقرات/ساعة، إعلان قبل كل N فيديو، فترة راحة بالساعات، وتفعيل/إيقاف الإعلان لكل فيديو. سعر النقرة لكل إعلان وأرباح تقديرية.

**الحماية:** تأكيد إيميل + كابتشا Turnstile، حد ساعي يطبّقه السيرفر، النقرة مش بتتحسب إلا بعد ثانيتين في تبويب الإعلان، حظر المستخدمين،
كشف الحسابات المتعددة على نفس الجهاز، والأدمن لازم يدخل بالتحقق بخطوتين (2FA).

**لوحة الأدمن:** متصلين الآن، رجوع المستخدمين (يوم/أسبوع)، رسوم آخر 14 يوم، أكثر الفيديوهات والمستخدمين، المصدر والجهاز والدولة،
أداء وأرباح كل إعلان، **معالج إضافة فيديو بـ6 خطوات** (الرابط، التفاصيل، القسم، وقت النشر [فوري/محدد/طابور يومي]، خيارات، مراجعة)،
جدول المجدولة، فحص الفيديوهات المعطلة وإخفاؤها تلقائياً، إدارة التعليقات، تصدير CSV.

**أتمتة:** إعلان تلقائي بكل فيديو جديد على قناة Telegram، تقرير يومي، ونسخة احتياطية أسبوعية مشفرة.

## التشغيل
1. **Supabase:** مشروع جديد، ثم SQL Editor وشغّل `supabase/schema.sql`.
2. **Auth:** Providers > Email > فعّل Confirm email. Multi-Factor (TOTP) لازم يكون مفعّل. وفي URL Configuration حط رابط موقعك.
3. **الكابتشا (اختياري):** من Cloudflare > Turnstile أنشئ Site، وخد Site key وSecret key. حط الـ Secret في Supabase > Auth > Attack Protection > Captcha.
4. **GitHub:** ارفع المجلد، وفي Settings > Secrets > Actions أضف: `SUPABASE_URL` و`SUPABASE_ANON_KEY` و`TURNSTILE_SITEKEY` (اتركها فاضية لو مش مستخدمها).
   فعّل Pages (Source: GitHub Actions). كل push على main ينشر تلقائياً.
5. سجّل حسابك وأكّد إيميلك، وشغّل آخر سطر في `schema.sql` عشان تبقى أدمن. وادخل `admin.html` وفعّل 2FA.
6. غيّر `YOUR-EMAIL` في `privacy.html` و`terms.html`، وراجعهم مع مختص قانوني قبل الإطلاق.

## Telegram (اختياري)
بوت من @BotFather. `supabase functions deploy announce daily-report --no-verify-jwt` ثم
`supabase secrets set TG_TOKEN=... TG_CHAT_ID=... TG_CHANNEL_ID=... SITE_URL=https://رابط-موقعك/` (البوت لازم يكون أدمن في القناة).
قبل التفعيل شغّل `update videos set announced = true;` عشان ما يتنشرش القديم. وفعّل `pg_cron` و`pg_net` وشغّل:
```sql
select cron.schedule('announce', '*/10 * * * *', $$ select net.http_post(url := 'https://YOUR-PROJECT.supabase.co/functions/v1/announce') $$);
select cron.schedule('daily-report', '0 18 * * *', $$ select net.http_post(url := 'https://YOUR-PROJECT.supabase.co/functions/v1/daily-report') $$);
```

## النسخ الاحتياطي الأسبوعي
أضف Secrets: `SUPABASE_SERVICE_KEY` (مفتاح service_role، سري جداً) و`BACKUP_PASSPHRASE` (كلمة سر للتشفير). الملف المشفر بيظهر في Actions > Artifacts.
فك التشفير: `gpg -d backup.tgz.gpg > backup.tgz`.

## دومين خاص مع Cloudflare
اشتري دومين وضيفه على Cloudflare، ثم أضف CNAME يشاور على `USERNAME.github.io`، وفي GitHub Pages > Custom domain اكتب الدومين وفعّل HTTPS.
حدّث Site URL في Supabase وSITE_URL في أسرار Telegram.

## ملاحظات
- الرسوم والأرباح التقديرية في اللوحة بتعتمد على آخر 1000 حدث للرسوم، أما الأرباح والرجوع فبيتحسبوا من السيرفر على كل البيانات.
- الأرباح تقديرية بسعر النقرة اللي أنت بتحطه، وبتتحسب بالسعر الحالي للإعلان.
- الدولة تقريبية من خدمة ipapi.co (مذكورة في سياسة الخصوصية).
- راجع سياسات شبكة الإعلانات اللي بتتعامل معاها بخصوص ربط النقر بتشغيل المحتوى.
