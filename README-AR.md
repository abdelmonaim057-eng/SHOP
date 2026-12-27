# ND SHOP 22 — واجهة Next.js وMagic UI

إعادة بناء واجهة متجر ND SHOP 22 باستخدام Next.js App Router وReact 19 وTypeScript، مع تصميم متجاوب ومكونات حركة مستوحاة من Magic UI.

## ما تتضمنه النسخة

- واجهة متجر تحريرية للهواتف والحواسيب.
- العربية والفرنسية والإنجليزية؛ اللغة الابتدائية تتبع إعداد `languageDefault` القادم من Worker الحالي، والعربية هي القيمة الاحتياطية. تفضيل اللغة المحفوظ في المتصفح له الأولوية.
- عرض المنتجات والفئات والبحث والترتيب والتصفية.
- تفاصيل المنتجات والصور والمقاسات والألوان والمفضلة.
- سلة وإتمام طلب ورموز تخفيض ورسوم توصيل حسب إعدادات المتجر.
- مكونات `BlurFade` و`MagicCard` و`ShimmerButton` و`BorderBeam`.

## التقنيات

- Next.js 15 وReact 19 وTypeScript.
- Tailwind CSS 4 وMotion for React وLucide.
- Cloudflare Worker الحالي `nd-shop-22-demo` وCloudflare D1 الحالية.

## تشغيل محلي

```bash
npm install
npm run dev
```

ثم افتح `http://localhost:3000`. عنوان Worker الافتراضي مضبوط داخل المشروع، ويمكن تغييره بمتغير `CLOUDFLARE_WORKER_URL`.

## فحص المشروع

```bash
npm audit
npm run typecheck
npm run build
```

## حماية البيانات

هذه الواجهة لا تنشئ قاعدة بيانات ولا تغيّر مخطط D1 ولا تنفّذ SQL migrations. مسارات `/api/*` و`/uploads/*` يعاد توجيهها إلى Worker الحالي. تبقى المنتجات والطلبات والخصومات في البنية الحالية.
