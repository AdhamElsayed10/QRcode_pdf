# نشر المشروع على Railway - شرح شامل

## ✅ التحضيرات المنجزة

تم تحديث المشروع ليكون جاهزاً للنشر على Railway:

### 1. دمج Frontend مع Backend
- تم تحديث `backend/Dockerfile.prod` ليبني Frontend و Backend معاً
- Backend الآن يخدم ملفات Frontend الثابتة من المجلد `public`
- طلب واحد إلى Railway لخدمة كل من API و Frontend

### 2. تحديث Backend
- تم تحديث `backend/src/app.js` ليخدم ملفات Frontend
- إضافة fallback routing للـ SPA (Single Page Application)

### 3. ملفات التكوين
- تم تحديث `railway.json` مع إضافة PORT
- تم إنشاء `.railwayignore` لتقليل حجم Build

---

## 🚀 خطوات النشر على Railway

### الخطوة 1: الذهاب إلى Railway
1. افتح [railway.app](https://railway.app)
2. قم بتسجيل الدخول أو إنشاء حساب جديد

### الخطوة 2: إنشاء مشروع جديد
1. اضغط على **"New Project"**
2. اختر **"Deploy from GitHub"**
3. اختر **username/pdf_project** (أو اسم الريبوزيتري الخاص بك)

### الخطوة 3: إضافة قاعدة البيانات
1. في لوحة التحكم، اضغط على **"Add"** أو **"+"**
2. اختر **"PostgreSQL"**
3. Railway سينشئ قاعدة بيانات تلقائياً
4. انسخ `DATABASE_URL` (ستظهر في متغيرات البيئة تلقائياً)

### الخطوة 4: إضافة متغيرات البيئة
اضغط على **"Variables"** وأضف المتغيرات التالية:

```
NODE_ENV=production
JWT_SECRET=your_super_secret_key_min_32_characters_very_secure_change_this
JWT_EXPIRES_IN=8h
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe_12345
MAX_FILE_SIZE_MB=20
CORS_ORIGIN=https://your-app-name.railway.app
PUBLIC_APP_URL=https://your-app-name.railway.app
PORT=5000
```

**أهم نقطة:** غيّر `JWT_SECRET` بكلمة سرية قوية (أكثر من 32 حرف)

### الخطوة 5: النشر
1. Railway سينشئ الخدمة تلقائياً عند ربط الريبوزيتري
2. اضغط على **Deploy**
3. انتظر حتى تنتهي عملية البناء (3-5 دقائق)
4. سيتلقى رابط URL للتطبيق

### الخطوة 6: التحقق من النشر
```bash
# اختبر الـ Health Check
curl https://your-app-name.railway.app/health

# يجب أن ترى:
{"status":"ok"}
```

---

## 🔧 متغيرات البيئة الهامة

| المتغير | القيمة | ملاحظة |
|--------|--------|--------|
| `NODE_ENV` | production | يجب أن تكون production |
| `DATABASE_URL` | auto | Railway توفرها تلقائياً من PostgreSQL |
| `JWT_SECRET` | **قيمة قوية** | غيّر هذه القيمة قبل النشر! |
| `ADMIN_EMAIL` | البريد الإداري | للحساب الإداري الأول |
| `ADMIN_PASSWORD` | كلمة السر | غيّر كلمة السر! |
| `CORS_ORIGIN` | رابط التطبيق | Railway يعطيك الرابط تلقائياً |
| `PUBLIC_APP_URL` | رابط التطبيق | نفس رابط CORS_ORIGIN |
| `MAX_FILE_SIZE_MB` | 20 | حجم الملفات الأقصى |

---

## ⚠️ ملاحظات هامة

### 1. تخزين الملفات (Uploads)
⚠️ **تحذير:** Railway يحذف المجلد `uploads` عند كل نشر جديد لأنه ليس في Volume

**الحل الأفضل:** استخدم خدمة تخزين خارجية:
- **Cloudinary** (صور و PDF)
- **AWS S3** (تخزين عام)
- **Firebase Storage** (تخزين سهل)

### 2. أول مرة تشغيل
عند أول نشر، سيتم:
1. إنشاء جداول قاعدة البيانات تلقائياً
2. تشغيل script البذر (seeding) لإنشاء حساب الإدارة

### 3. تحديث البيانات
إذا أضفت حقول جديدة في `prisma/schema.prisma`:
```bash
# محلياً قبل النشر
npm run db:push
```

---

## 🔄 عملية النشر المستقبلية

بعد أول نشر، كل `git push` إلى `main` سينشئ نشر جديد تلقائياً:

```bash
# في جهازك المحلي
git add .
git commit -m "رسالة التحديث"
git push origin main

# Railway سيكتشف التغيير تلقائياً وسينشر
```

---

## 🐛 استكشاف الأخطاء

### ❌ خطأ: "Failed to build image"
**السبب:** مشكلة في الـ Dockerfile
**الحل:**
1. اضغط على "View logs"
2. ابحث عن الخطأ الفعلي
3. أصلح الخطأ وادفع التغييرات مرة أخرى

### ❌ خطأ: "CORS Error"
**السبب:** متغير CORS_ORIGIN غير صحيح
**الحل:**
1. تأكد أن `CORS_ORIGIN` يشير إلى رابط Railway الصحيح
2. أعد النشر بعد التحديث

### ❌ خطأ: "Database connection failed"
**السبب:** متغير DATABASE_URL غير صحيح
**الحل:**
1. تأكد من أن PostgreSQL مضافة في المشروع
2. تحقق من أن DATABASE_URL موجودة في المتغيرات

### ❌ خطأ: "Cannot find module"
**السبب:** Missing dependencies
**الحل:**
```bash
# محلياً
npm run install:all
git add package-lock.json
git push
```

---

## 📊 مراقبة التطبيق

بعد النشر، يمكنك:

1. **عرض السجلات:**
   - اضغط على **"Logs"** في Railway dashboard
   - سترى رسائل التطبيق

2. **مراقبة الأداء:**
   - اضغط على **"Metrics"**
   - شاهد استهلاك CPU و Memory

3. **إعادة تشغيل:**
   - اضغط على **"Redeploy"** لإعادة تشغيل

---

## ✅ قائمة التحقق قبل النشر

- [ ] تغيير `JWT_SECRET` إلى قيمة قوية
- [ ] تغيير `ADMIN_PASSWORD` إلى كلمة سر قوية
- [ ] التأكد من أن `CORS_ORIGIN` و `PUBLIC_APP_URL` صحيحة
- [ ] اختبار النشر في بيئة تجريبية أولاً
- [ ] التأكد من backup لقاعدة البيانات

---

## 🎉 تهانينا!

تطبيقك الآن جاهز للنشر على Railway! إذا واجهت أي مشكلة، راجع قسم استكشاف الأخطاء أعلاه.
