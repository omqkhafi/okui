// SPDX-License-Identifier: Apache-2.0
// The words and the lists of the Micro interactions and Morph pages. The numbers are not here: the
// dictionary is `registry/okui/lib/micro.ts` and the morph is `lib/morph.ts`, the files that ship, so
// the tables, the live labs and the Markdown twins can never differ from what a project installs.
import type { MicroName } from "@/lib/okui/micro";

import type { Locale } from "./locale";

/** English first, Arabic second. */
export type Pair = readonly [en: string, ar: string];

export const pick = (pair: Pair, locale: Locale) => pair[locale === "ar" ? 1 : 0];

const en = {
  labRegion: "Live micro interactions",
  morphRegion: "Live morphs",
  slow: "0.25× speed",
  reduce: "Reduce motion",
  replay: "Replay",
  slowNote:
    "The speed button slows what the page's CSS plays: the tokens are scaled, so a press, a check, a flash, a shake and a roll take four times as long. The springs of the thumb and the loading button are plain motion and stay as they are.",
  reduceNote:
    "The reduce button stands in for the system setting, which a page cannot change: it sets every duration to 1 ms and the press scale to 1, which is what the setting does.",
  tryHover: "Hover (a mouse only)",
  tryPress: "Press and hold",
  tryFocus: "Press Tab to reach it",
  save: "Save",
  saved: "Saved",
  failed: "Failed",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Could not copy",
  copySample: "var(--ok-dur-flash)",
  invalid: "Not a valid email",
  sendBadValue: "Show the error",
  name: "Name",
  how: "How",
  length: "Length",
  curve: "Curve",
  reduced: "Reduced motion",
  direction: "Along the line",
  token: "Token",
  value: "Value",
  use: "Use",
  behavior: "Behavior",
  components: "Components",
  copyToken: "Copy the token",
  copiedToken: "Copied",
  copyTokenFailed: "Could not copy",
  flips: "Flips with the page",
  fixed: "Same in both",
  response: "response",
  play: "plays once",
  instant: "instant",
  beat: "a beat",
  count: "Count",
  again: "Again",
  items: ["Draft", "Review", "Publish", "Archive"],
  stagger: "Stagger",
  morphA: "Button to confirmation",
  morphB: "Icon to search",
  morphC: "Pill to panel",
  morphSequence: "The order of the parts",
  frame: "Frame",
  content: "Content",
  opening: "Opening",
  closing: "Closing",
  delete: "Delete",
  sure: "Delete it?",
  cancel: "Cancel",
  confirm: "Delete",
  searchLabel: "Search",
  searchPlaceholder: "Search the library",
  pill: "Details",
  panelTitle: "Order 1042",
  panelBody: "Packed on Tuesday and out for delivery. It arrives tomorrow.",
  panelClose: "Close",
  stateConfirm: "Confirmation shown",
  stateRest: "Back to rest",
  stateSearch: "Search open",
  stateSearchClosed: "Search closed",
  statePanel: "Details open",
  statePanelClosed: "Details closed",
  toggle: "Toggle",
} as const;

type Widen<T> = { [K in keyof T]: T[K] extends readonly string[] ? readonly string[] : string };
export type MicroPageText = Widen<typeof en>;

const ar: MicroPageText = {
  labRegion: "التفاعلات الدقيقة الحية",
  morphRegion: "التحولات الحية",
  slow: "سرعة 0.25×",
  reduce: "تقليل الحركة",
  replay: "أعد التشغيل",
  slowNote:
    "زر السرعة يبطّئ ما تشغّله CSS في الصفحة: تُضرب الرموز في أربعة، فتستغرق الضغطة والعلامة والوميض والاهتزاز والتدحرج أربعة أمثالها. أما نوابض الإبهام وزر التحميل فحركة عادية وتبقى كما هي.",
  reduceNote:
    "زر تقليل الحركة ينوب عن إعداد النظام الذي لا تستطيع الصفحة تغييره: يجعل كل مدة 1 مللي ثانية ومقياس الضغط 1، وهذا ما يفعله الإعداد.",
  tryHover: "مرّر المؤشر (بالفأرة فقط)",
  tryPress: "اضغط واستمر",
  tryFocus: "اضغط Tab لتصل إليه",
  save: "حفظ",
  saved: "تم الحفظ",
  failed: "تعذّر الحفظ",
  copy: "نسخ",
  copied: "تم النسخ",
  copyFailed: "تعذّر النسخ",
  copySample: "var(--ok-dur-flash)",
  invalid: "بريد إلكتروني غير صالح",
  sendBadValue: "أظهر الخطأ",
  name: "الاسم",
  how: "الطريقة",
  length: "المدة",
  curve: "المنحنى",
  reduced: "تقليل الحركة",
  direction: "مع اتجاه السطر",
  token: "الرمز",
  value: "القيمة",
  use: "الاستعمال",
  behavior: "السلوك",
  components: "المكوّنات",
  copyToken: "انسخ الرمز",
  copiedToken: "تم النسخ",
  copyTokenFailed: "تعذّر النسخ",
  flips: "ينعكس مع الصفحة",
  fixed: "واحد في الاتجاهين",
  response: "استجابة",
  play: "مرة واحدة",
  instant: "فوري",
  beat: "إيقاع",
  count: "العدّ",
  again: "من جديد",
  items: ["مسودة", "مراجعة", "نشر", "أرشفة"],
  stagger: "التتابع",
  morphA: "من زر إلى تأكيد",
  morphB: "من أيقونة إلى بحث",
  morphC: "من حبة إلى لوحة",
  morphSequence: "ترتيب الأجزاء",
  frame: "الإطار",
  content: "المحتوى",
  opening: "عند الفتح",
  closing: "عند الإغلاق",
  delete: "حذف",
  sure: "تحذف؟",
  cancel: "إلغاء",
  confirm: "حذف",
  searchLabel: "بحث",
  searchPlaceholder: "ابحث في المكتبة",
  pill: "التفاصيل",
  panelTitle: "الطلب 1042",
  panelBody: "جُهّز يوم الثلاثاء وخرج للتوصيل. يصل غدًا.",
  panelClose: "إغلاق",
  stateConfirm: "ظهر سؤال التأكيد",
  stateRest: "عاد إلى حالته",
  stateSearch: "البحث مفتوح",
  stateSearchClosed: "البحث مغلق",
  statePanel: "التفاصيل مفتوحة",
  statePanelClosed: "التفاصيل مغلقة",
  toggle: "بدّل",
};

export const MICRO_PAGE: Record<Locale, MicroPageText> = { en, ar };

/** What each entry is called, how it is turned on in words, and what is left of it under reduced motion. */
export const MICRO_LABELS: Record<MicroName, { name: Pair; reduced: Pair }> = {
  hover: {
    name: ["Hover", "التمرير"],
    reduced: [
      "Unchanged: it is a color, never a movement. A touch screen has none.",
      "لا يتغير: لون وليس حركة. وشاشة اللمس لا تعرفه.",
    ],
  },
  press: {
    name: ["Press", "الضغط"],
    reduced: [
      "The scale is 1, so the control does not sink. The pressed color stays.",
      "المقياس 1 فلا يغوص العنصر، ويبقى لون الضغط.",
    ],
  },
  focus: {
    name: ["Focus", "التركيز"],
    reduced: ["Unchanged: the ring is never animated.", "لا يتغير: الحلقة لا تُحرَّك أبدًا."],
  },
  check: {
    name: ["Check", "التحديد"],
    reduced: ["The mark is there whole, with no drawing.", "العلامة موجودة كاملة بلا رسم."],
  },
  toggle: {
    name: ["Toggle", "التبديل"],
    reduced: [
      "The thumb is at the other end at once and the track changes color.",
      "الإبهام عند الطرف الآخر فورًا، ويتغير لون المسار.",
    ],
  },
  success: {
    name: ["Success", "النجاح"],
    reduced: ["No wash. The icon and the word say it.", "لا وميض. تقوله الأيقونة والكلمة."],
  },
  error: {
    name: ["Error", "الخطأ"],
    reduced: [
      "No shake. The invalid color and the message stay.",
      "لا اهتزاز. يبقى لون الخطأ والرسالة.",
    ],
  },
  loading: {
    name: ["Loading to done", "التحميل ← الاكتمال"],
    reduced: [
      "The icon changes with a fade, with no scale. The spinner turns slowly.",
      "تتغير الأيقونة بتلاشٍ دون تكبير، ويدور المؤشر ببطء.",
    ],
  },
  copy: {
    name: ["Copy", "النسخ"],
    reduced: [
      "The icon changes with a fade, and the word is spoken.",
      "تتغير الأيقونة بتلاشٍ، وتُنطق الكلمة.",
    ],
  },
  enter: {
    name: ["Enter", "الظهور"],
    reduced: ["It is simply there, with no rise.", "يكون موجودًا ببساطة، دون صعود."],
  },
  exit: {
    name: ["Exit", "الاختفاء"],
    reduced: ["A quick fade, with no scale.", "تلاشٍ سريع دون تصغير."],
  },
  count: {
    name: ["Count", "تغيّر الرقم"],
    reduced: ["The number changes, with no roll.", "يتغير الرقم دون تدحرج."],
  },
  ripple: {
    name: ["Ripple", "التموّج"],
    reduced: ["It does not play.", "لا يُشغَّل."],
  },
  stagger: {
    name: ["Stagger", "التتابع"],
    reduced: ["The step is 0: the group arrives together.", "الخطوة 0: تصل المجموعة معًا."],
  },
};

type Use = { component: string; part: Pair };

/** Which component wears which micro interaction. Each is a thing the code does today. */
export const MICRO_USES: { behavior: MicroName; uses: Use[] }[] = [
  {
    behavior: "hover",
    uses: [
      { component: "button", part: ["the overlay", "الطبقة الفاتحة"] },
      { component: "toggle", part: ["the overlay", "الطبقة الفاتحة"] },
      { component: "input", part: ["the overlay", "الطبقة الفاتحة"] },
    ],
  },
  {
    behavior: "press",
    uses: [
      { component: "button", part: ["the sink", "الغوص"] },
      { component: "toggle", part: ["the sink", "الغوص"] },
      { component: "segmented", part: ["the sink", "الغوص"] },
      { component: "card", part: ["the surface sink", "غوص السطح"] },
    ],
  },
  {
    behavior: "focus",
    uses: [{ component: "button", part: ["the ring", "الحلقة"] }],
  },
  {
    behavior: "check",
    uses: [
      { component: "checkbox", part: ["the mark draws", "العلامة ترسم نفسها"] },
      { component: "inline-edit", part: ["the saved tick", "علامة الحفظ"] },
    ],
  },
  {
    behavior: "toggle",
    uses: [
      { component: "switch", part: ["the thumb", "الإبهام"] },
      { component: "radio", part: ["the dot", "النقطة"] },
      { component: "segmented", part: ["the surface", "السطح"] },
    ],
  },
  {
    behavior: "success",
    uses: [{ component: "button", part: ["stateful result", "نتيجة الحالة"] }],
  },
  {
    behavior: "error",
    uses: [
      { component: "input", part: ["every text field", "كل حقل نصي"] },
      { component: "code-input", part: ["the shake", "الاهتزاز"] },
      { component: "switch", part: ["the blocked press", "الضغط المحجوب"] },
    ],
  },
  {
    behavior: "loading",
    uses: [
      { component: "button", part: ["the icon slot", "خانة الأيقونة"] },
      { component: "expanding-button-group", part: ["the icon", "الأيقونة"] },
    ],
  },
  {
    behavior: "copy",
    uses: [],
  },
  {
    behavior: "enter",
    uses: [{ component: "slot-picker", part: ["the slots", "الخانات"] }],
  },
  {
    behavior: "exit",
    uses: [
      { component: "tooltip", part: ["the popup", "النافذة"] },
      { component: "popover", part: ["the popup", "النافذة"] },
      { component: "menu", part: ["the popup", "النافذة"] },
      { component: "dialog", part: ["the dim and the sheet", "التعتيم واللوحة"] },
    ],
  },
  {
    behavior: "count",
    uses: [
      { component: "code-input", part: ["a typed character", "الحرف المكتوب"] },
      { component: "countdown", part: ["the animated digits", "الأرقام المتحركة"] },
    ],
  },
  {
    behavior: "ripple",
    uses: [
      { component: "button", part: ["the press", "الضغطة"] },
      { component: "toolbar", part: ["the items", "العناصر"] },
    ],
  },
  {
    behavior: "stagger",
    uses: [
      { component: "slot-picker", part: ["the rows", "الصفوف"] },
      { component: "timeline", part: ["the entries", "الإدخالات"] },
      { component: "float-button", part: ["the actions", "الإجراءات"] },
    ],
  },
];

/** The morphs the library has, and what each one is made of. */
export const MORPH_USES: { component: string; change: Pair; made: Pair }[] = [
  {
    component: "confirm-morph",
    change: ["A button becomes a question, then a result", "زر يصير سؤالًا ثم نتيجة"],
    made: [
      "useMorph, faceMotion and partMotion on the springs of the morph",
      "useMorph وfaceMotion وpartMotion على نوابض التحول",
    ],
  },
  {
    component: "morph-select",
    change: ["A trigger grows into a list", "زناد ينمو إلى قائمة"],
    made: [
      "The frame is a CSS transition of four insets, the content is clipped to it",
      "الإطار انتقال CSS لأربعة هوامش، والمحتوى مقصوص عليه",
    ],
  },
  {
    component: "expanding-search",
    change: ["An icon becomes a field", "أيقونة تصير حقلًا"],
    made: [
      "A measured width on SPRING_PANEL, and the closed field is inert",
      "عرض مقيس على SPRING_PANEL، والحقل المغلق inert",
    ],
  },
  {
    component: "expanding-button-group",
    change: ["An icon button reveals its word", "زر أيقونة يكشف كلمته"],
    made: [
      "A measured width on SPRING_SWAP, and swapMotion for the icon",
      "عرض مقيس على SPRING_SWAP، وswapMotion للأيقونة",
    ],
  },
  {
    component: "button",
    change: [
      "A button takes a spinner, a tick or a cross in its own width",
      "زر يأخذ مؤشرًا أو علامة في عرضه",
    ],
    made: [
      "A measured label width on SPRING_SWAP, and swapMotion for the icon",
      "عرض نص مقيس على SPRING_SWAP، وswapMotion للأيقونة",
    ],
  },
  {
    component: "segmented",
    change: ["One surface moves to the chosen item", "سطح واحد ينتقل إلى العنصر المختار"],
    made: ["layoutId on SPRING_GLIDE", "layoutId على SPRING_GLIDE"],
  },
];

/** The tokens of the morph, in the order the page lists them. */
export const MORPH_TOKENS: { token: string; use: Pair }[] = [
  {
    token: "--ok-dur-morph",
    use: [
      "How long a surface takes to reach a bigger size. A smaller one takes a little less.",
      "كم يستغرق السطح ليبلغ حجمًا أكبر. والأصغر يستغرق أقل قليلًا.",
    ],
  },
  {
    token: "--ok-dur-morph-out",
    use: ["How fast the content that is leaving clears.", "سرعة زوال المحتوى الذي يغادر."],
  },
  {
    token: "--ok-dur-morph-delay",
    use: [
      "How long the content that arrives waits for its frame.",
      "كم ينتظر المحتوى القادم إطاره.",
    ],
  },
  {
    token: "--ok-morph-blur",
    use: [
      "The blur content leaves into and arrives from.",
      "التمويه الذي يغادر المحتوى إليه ويأتي منه.",
    ],
  },
];

/** Where the page of a component is, for the few that sit under another one. */
const PAGES: Record<string, string> = {
  "expanding-search": "/docs/components/input/expanding-search",
  "expanding-button-group": "/docs/components/button/expanding",
  "morph-select": "/docs/components/select/morph-select",
  "code-input": "/docs/components/input/code",
  "float-button": "/docs/components/button/float",
  input: "/docs/components/input",
};

export const componentPath = (component: string) =>
  PAGES[component] ?? `/docs/components/${component}`;
