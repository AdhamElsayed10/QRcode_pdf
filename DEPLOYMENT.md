# نشر المشروع على Railway

## المتطلبات
- حساب على [Railway](https://railway.app)
- CLI لـ Railway (اختياري) أو استخدام الويب مباشرة
- Git repository

## الخطوات

### 1. تحضير قاعدة البيانات

1. ادخل إلى [railway.app](https://railway.app)
2. اضغط على "New Project"
3. اختر "Provision PostgreSQL"
4. سيتم إنشاء قاعدة بيانات جديدة
5. انسخ `DATABASE_URL` من الإعدادات

### 2. إنشاء خدمة Backend

1. في نفس المشروع، اضغط على "New Service" 
2. اختر "GitHub Repo" وربط المجلد الخاص بك
3. اختر `backend/Dockerfile.prod` كـ Dockerfile
4. في الإعدادات (Settings)، أضف متغيرات البيئة:

```env
NODE_ENV=production
DATABASE_URL=<من قاعدة البيانات>
JWT_SECRET=<مفتاح سري قوي من 32 حرف>
JWT_EXPIRES_IN=8h
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe_12345
PUBLIC_APP_URL=<رابط Backend من Railway>
CORS_ORIGIN=<رابط Frontend من Railway>
MAX_FILE_SIZE_MB=20
PORT=5000
```

5. قم بـ Deploy

### 3. إنشاء خدمة Frontend (اختياري)

إذا أردت نشر Frontend بشكل منفصل:

1. أضف خدمة جديدة في نفس المشروع
2. ربط Repository
3. اختر `frontend/Dockerfile.prod`
4. قم بـ Deploy

### 4. تحديث متغيرات CORS

بعد الحصول على روابط الـ Deploy:
1. حدّث `CORS_ORIGIN` في Backend ليشير إلى عنوان Frontend
2. حدّث `PUBLIC_APP_URL` ليشير إلى عنوان Backend
3. أعد Deploy

## خيارات بديلة

### دمج Frontend مع Backend

يمكنك تقديم Frontend من Backend مباشرة:

1. بناء Frontend: `npm run build` في مجلد frontend
2. نسخ البناء إلى backend: `backend/public`
3. تحديث Backend ليخدم الملفات الثابتة

```javascript
// في app.js - أضف قبل API routes
app.use(express.static(path.join(__dirname, '..', 'public')));
```

## استكشاف الأخطاء

### خطأ في قاعدة البيانات
- تأكد من صحة `DATABASE_URL`
- تحقق من أن قاعدة البيانات قابلة للوصول من Railway

### مشاكل في الـ Upload
- Railway يحذف الملفات بعد كل Redeploy (لأن `uploads/` ليست في Volume)
- الحل: استخدم خدمة تخزين خارجية (S3، Cloudinary، إلخ)

### CORS Issues
- تأكد من تحديث `CORS_ORIGIN` بالقيمة الصحيحة
- تحقق من رؤوس الطلب

## النشر من سطر الأوامر

إذا كنت تستخدم Railway CLI:

```bash
# تثبيت Railway CLI
npm i -g @railway/cli

# تسجيل الدخول
railway login

# ربط المشروع
railway init

# النشر
railway up
```

## المراقبة والصيانة

1. مراقبة Logs من Railway Dashboard
2. تعيين متغيرات البيئة الحساسة في Railway وليس في الكود
3. تحديث النسخ الدورية للمكتبات
4. استخدام HTTPS دائماً في الإنتاج
