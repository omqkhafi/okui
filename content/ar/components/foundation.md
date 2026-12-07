---
title: الأساس
description: الرموز والأشكال الجاهزة والأدوات المساعدة والنصوص وقيم الحركة التي يبني عليها كل عنصر آخر.
kind: component
order: 1
item: foundation
preview: foundation
---

## الاستخدام {#usage}

ليس في الأساس مكوّن يُعرض. هو يضيف CSS إلى ملف الأنماط العام، وثلاثة ملفات إلى مشروعك: `lib/okui/messages.ts` و`lib/okui/motion.ts` و`hooks/okui/use-messages.tsx`. تعتمد عليه عناصر أخرى، فنادرًا ما تثبّته بنفسك.

```tsx
import { useMessages } from "@/hooks/okui/use-messages";

export function Retry() {
  const messages = useMessages();
  return <button type="button">{messages.tryAgain}</button>;
}
```

## الرموز {#tokens}

الرموز متغيرات CSS على `:root` داخل الطبقة `ok`، فيمكن لأنماطك الخاصة أن تتجاوزها.

| الرمز              | القيمة الافتراضية                | الاستخدام                                                                                         |
| ------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------ |
| `--ok-dur-press`   | `120ms`                         | استجابة الضغط. مدة `hover` هي 150ms، و`popover` 180ms، و`menu` 200ms، و`modal` 300ms.            |
| `--ok-ease-out`    | `cubic-bezier(0.16, 1, 0.3, 1)` | منحنى التسارع الافتراضي. بجانبه `--ok-ease-in-out` و`--ok-ease-drawer`.                           |
| `--ok-press-scale` | `0.97`                          | مقدار التصغير أثناء الضغط. وللأسطح `--ok-press-scale-surface` وقيمته `0.985`.                     |
| `--ok-control-md`  | `32px`                          | ارتفاع عنصر التحكم. المقاس `xs` هو 24px، و`sm` 28px، و`lg` 36px.                                 |
| `--ok-hit-min`     | `44px`                          | أصغر مساحة لمس.                                                                                  |
| `--ok-ring-width`  | `3px`                           | عرض حلقة التركيز، مع `--ok-ring-offset` وقيمته 2px.                                              |
| `--ok-icon-stroke` | `1.5`                           | سماكة خط الأيقونة.                                                                                |
| `--ok-dir`         | `1`                             | القيمة `1` في الكتابة من اليسار إلى اليمين، و`-1` في الكتابة من اليمين إلى اليسار. يضبطها `dir`. |
| `--ok-leading-ar`  | `1.75`                          | ارتفاع السطر للنص العربي.                                                                        |
| `--ok-font-sans`   | حزمة خطوط النظام                | خطوط النظام مع Noto Sans Arabic.                                                                 |

عند تفعيل `prefers-reduced-motion: reduce` تصبح كل المدد 1ms وتصبح مقاييس الضغط 1.

## الأشكال الجاهزة {#shapes}

اضبط `data-ok-shape` على أي عنصر لتغيير استدارة كل ما بداخله. وبدون هذه السمة تُطبَّق القيم الافتراضية.

| الشكل     | عنصر التحكم | السطح        | الشارة      |
| --------- | ----------- | ------------ | ----------- |
| `sharp`   | 0           | 0            | 0           |
| `rounded` | `radius-xl` | `radius-xl`  | `radius-md` |
| `pill`    | كاملة       | `radius-3xl` | كاملة       |

تتبع استدارتا الصورة الرمزية ومربع الاختيار الأشكال نفسها. تقرأ المكوّنات `--ok-radius-control` و`--ok-radius-surface` و`--ok-radius-badge` و`--ok-radius-avatar` و`--ok-radius-check`، ولا تستخدم استدارة ثابتة أبدًا.

## الأدوات المساعدة {#utilities}

أدوات Tailwind المساعدة القادمة من الأساس، وتستخدمها كل العناصر.

| الأداة           | الأثر                                                                  |
| --------------- | --------------------------------------------------------------------- |
| `ok-press`      | تصغّر العنصر أثناء الضغط بمدة الضغط ومنحناه.                           |
| `ok-focus-ring` | حلقة تركيز ظاهرة عند `:focus-visible`.                                |
| `ok-hover`      | طبقة خفيفة عند المرور بالمؤشر، وفي الأجهزة التي تدعم المرور فقط.       |
| `ok-text`       | في العربية: بلا تباعد بين الحروف وبلا أحرف كبيرة وبارتفاع السطر العربي. |

السمة `data-ok-mirror` تقلب العنصر أفقيًا عند الكتابة من اليمين إلى اليسار. والسمة `data-ok-icon` تطبّق رمز سماكة الخط على ملف SVG.

## النصوص {#messages}

يصدّر `lib/okui/messages.ts` مجموعتي النصوص `en` و`ar`، والنوع `Messages`، والدالة `resolveMessages(lang)` التي تعيد المجموعة العربية لأي وسم لغة عربي والإنجليزية فيما سواه. لا تحمل المكوّنات نصًّا إنجليزيًا مضمّنًا أبدًا.

تختار `useMessages(lang?)` اللغة من وسيطها أولًا، ثم من `MessagesProvider`، ثم من أقرب سمة `lang` في المستند. وتبيّن صفحة [التثبيت](/installation) موضع المزوّد.

## قيم الحركة {#motion}

يضم `lib/okui/motion.ts` القيم نفسها التي في رموز CSS، لاستخدامها في شيفرة الحركة. وهي أرقام ومصفوفات بسيطة، فتعمل مع أي مكتبة حركة.

```ts
import { DURATION, EASE_OUT, SPRING_PRESS } from "@/lib/okui/motion";

const transition = { duration: DURATION.popover, ease: EASE_OUT };
```

يحمل `DURATION_MS` المدد بالميلي ثانية، ويحمل `DURATION` المدد بالثواني، ويحمل `PRESS_SCALE` و`PRESS_SCALE_SURFACE` مقياسي الضغط. أما `SPRING_PRESS` و`SPRING_SWAP` فإعدادات نابضية.

## منفذ الاستجابة {#feedback}

منفذ الاستجابة عنصر مستقل هو `@okui/feedback`. تطلق المكوّنات أحداثًا مثل `press` و`toggle` و`success` و`error`، ولكل حدث `source` قيمته `pointer` أو `keyboard` أو `agent`. لا يعالج هذه الأحداث أحد افتراضيًا. ويمكن لمزوّد أن يعالجها دون تغيير أي مكوّن.

```install
@okui/feedback
```

```tsx
import { FeedbackProvider } from "@/lib/okui/feedback";

const handlers = { success: ({ source }) => console.log("success from", source) };

export function Providers({ children }: { children: React.ReactNode }) {
  return <FeedbackProvider handlers={handlers}>{children}</FeedbackProvider>;
}
```

أبقِ `handlers` ثابتًا، بتعريفه خارج المكوّن أو بحفظه بـ `useMemo`.

## إمكانية الوصول {#accessibility}

- تمنح `ok-focus-ring` كل عنصر تحكم حلقة تركيز ظاهرة، ويبلغ تباين لونها 3:1 على الأقل في السمة المحايدة.
- يضبط `--ok-hit-min` مساحة اللمس عند 44px.
- يحصل من يفضّلون تقليل الحركة على مدد 1ms وبلا تصغير عند الضغط.

## الكتابة من اليمين إلى اليسار {#rtl}

- يتبع `--ok-dir` السمة `dir` لأقرب عنصر أصل، فتتبع العناصر المعكوسة اتجاه حاويتها هي.
- يستخدم النص العربي `ok-text` للحصول على التباعد بين الحروف وارتفاع السطر الصحيحين.
- كل CSS في الأساس يستخدم خصائص منطقية، بلا يمين أو يسار فعليين.
