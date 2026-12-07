---
title: التثبيت
description: ما يحتاجه مشروعك، وثلاث خطوات لتثبيت أول عنصر من OKUI.
kind: doc
order: 2
---

## المتطلبات {#prerequisites}

يُثبَّت OKUI عبر أداة shadcn، ولذلك يحتاج مشروعك إلى ما يلي.

- مشروع مُعدّ بأداة shadcn، أي أن فيه ملف `components.json`، مع Tailwind CSS الإصدار 4.
- أن يشير الاسم المستعار `@/*` إلى جذر المشروع، أو إلى `src/` إن كان في مشروعك مجلد `src`.
- وجود الصنف `dark` على أحد العناصر الأصلية للصفحة إذا استخدمت السمة المحايدة في الوضع الداكن.

جُرّب التثبيت على مشاريع Next.js أُنشئت بالأمر `shadcn init`، بمجلد `src/` وبدونه، وعلى القواعد الافتراضية وقاعدة UI SDK وقاعدة Radix.

## إضافة السجل {#registry}

أضف مدخل `@okui` تحت `registries` في ملف `components.json`:

```json title=components.json
{
  "registries": {
    "@okui": "https://ui.omqkhafi.dev/r/{name}.json"
  }
}
```

فهرس السجل في `/r/registry.json`، وكل عنصر في `/r/<name>.json`.

## تثبيت عنصر {#install}

مرّر اسم العنصر مسبوقًا بـ `@okui/`. العناصر التي تعتمد على غيرها تثبّتها معها، فتثبيت الأيقونة يجلب الأساس أيضًا.

```install
@okui/icon
```

يحدث ثلاثة أمور عند أول تثبيت، ويمكنك التحقق من كل منها في مشروعك بعد ذلك.

- تُكتب المكوّنات في `components/okui/` ولا تُكتب أبدًا في `components/ui/`. وتذهب الشيفرة المساندة إلى `lib/okui/` والخطّافات إلى `hooks/okui/`.
- يضيف المثبّت سطر طبقة UI SDK، وهو `@layer ui-sdk, ok;`، إلى ملف CSS العام قبل استيراد Tailwind. لا تكتبه بنفسك.
- يضيف الأساس رموزه وأشكاله المسبقة وأدواته المساعدة إلى ملف CSS العام.

## تغليف التطبيق بـ MessagesProvider {#messages}

تقرأ المكوّنات نصوصها عبر `useMessages`. بدون المزوّد يستخدم العرض الأول الإنجليزية ثم يتحول إلى لغة المستند بعد الربط، فتومض الإنجليزية في الصفحة العربية. غلّف التطبيق مرة واحدة في التخطيط الجذري:

```tsx title=app/layout.tsx
import { MessagesProvider } from "@/hooks/okui/use-messages";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <MessagesProvider lang="ar">{children}</MessagesProvider>
      </body>
    </html>
  );
}
```

اضبط `lang` و`dir` على `html` بحسب لغة الصفحة. يقرأ الأساس `dir` لعكس الأيقونات الاتجاهية.

## تفعيل السمة {#theme}

لا تُثبَّت السمة المحايدة مع المكوّنات. ثبّتها عندما تريدها:

```install
@okui/theme-neutral
```

تستبدل السمة رموز الألوان في ملف CSS العام، للوضعين الفاتح والداكن. فإن كان مشروعك يعرّف ألوانه الخاصة فستُستبدل. انظر صفحة [المحايدة](/themes/neutral) لمعرفة الرموز.
