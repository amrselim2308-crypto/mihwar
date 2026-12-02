# 🚀 قائمة خطوات إطلاق منصة مِحور رسمياً (Production Checklist)

هذا الدليل يختصر لك الخطوات المتبقية لنقل المنصة من جهازك إلى الإنترنت الفعلي أمام المستخدمين والطلاب والمعلمين.

---

## 🟢 1. تفعيل الذكاء الاصطناعي الفعلي (Google Gemini) - مجاناً في دقيقة:

حالياً مساعد الدراسة في المنصة يعمل بمحاكاة ذكية ونماذج إجابات معدة مسبقاً. لجعله يجيب على أي سؤال دراسي حي:
1. ادخل على [Google AI Studio](https://aistudio.google.com/).
2. سجّل بحساب جوجل واضغط على **Get API Key**.
3. انسخ المفتاح، ثم افتح ملف `.env` في المشروع وضع القيم التالية:
   ```env
   AI_API_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
   AI_API_KEY=ضع_مفتاحك_هنا
   AI_MODEL=gemini-1.5-flash
   ```
   *(ملاحظة: يوفر جوجل حصة مجانية سخية جداً للاستخدام التعليمي).*

---

## 🗄️ 2. قاعدة البيانات (MySQL):

المنصة مبنية على **MySQL** عبر Drizzle (وليس PostgreSQL). الطريقة المعتمدة هي Docker Compose، فهو يشغّل MySQL وMinIO وCaddy معاً:
* انسخ `.env.example` إلى `.env` واملأ القيم بأسرار **عشوائية طويلة** (لا تستخدم أي قيمة تجريبية):
   ```env
   MYSQL_PASSWORD=...
   MYSQL_ROOT_PASSWORD=...
   DATABASE_URL=mysql://mihwar:<MYSQL_PASSWORD>@db:3306/mihwar
   ```
* شغّل الخدمات ثم أنشئ الجداول:
   ```bash
   docker compose up -d --build
   docker compose exec app pnpm db:migrate
   ```
* لو استخدمت قاعدة MySQL مُدارة خارجية، ضع رابطها في `DATABASE_URL` بصيغة `mysql://...`.

---

## 💳 3. تفعيل بوابة الدفع (Paymob):

1. أنشئ حساب تاجر على [بوابة Paymob](https://paymob.com/).
2. انسخ بيانات الاختبار (Sandbox):
   - `Secret Key`
   - `Public Key`
   - `HMAC Secret`
   - `Integration ID`
3. ضعها في ملف `.env`، وستتمكن العائلات من حجز الحصص والدفع بالفيزا والمحافظ الإلكترونية تلقائياً.

---

## 🌐 4. رفع المنصة على استضافة سحابية (Cloud Deployment):

لديك 3 خيارات فائقة السهولة والسرعة:

### الخيار أ: الرفع السريع على Vercel أو Railway (الأسهل):
1. ارفع المشروع على حسابك في GitHub.
2. ادخل على [Railway](https://railway.app) أو [Render](https://render.com).
3. اختر المستودع الخاص بك واضغط **Deploy**.
4. أضف المتغيرات البيئية من ملف `.env` داخل لوحة تحكم الاستضافة.

### الخيار ب: تشغيل الحاوية الكاملة عبر Docker (الخيار المؤسسي):
إذا كان لديك سيرفر خاص (VPS):
```bash
docker compose up -d --build
```
سيعمل السيرفر وقاعدة البيانات وتخزين الملفات MinIO وخادم Caddy مع شهادة HTTPS التلقائية فوراً.

---

## 🛡️ 5. تأسيس حساب المدير الأول (Admin Bootstrap):

بمجرد تشغيل السيرفر، يمكنك تسجيل الدخول كمدير للنظام للتحكم في قبول المعلمين ومراجعة المستندات:
* ادخل على الرابط: `/admin`
* استخدم الرمز المخصص في `.env`:
  `BOOTSTRAP_ADMIN_TOKEN=mihwar_admin_setup_token_2026_secure`
* من هناك ستتمكن من مراجعة كل طلبات المعلمين المتقدمين وتفعيلهم بنقرة زر واحدة.

---
© 2026 منصة مِحور التعليمية (MIHWAR)
