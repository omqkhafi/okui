// SPDX-License-Identifier: Apache-2.0
// The names of the sounds and of their groups, in both languages, for the Sounds page. The shipped
// library carries no text: a sound is a name, and what to call it is the page's business.
import type { SoundName } from "@/lib/okui/sounds";

import type { Locale } from "./locale";

type Pair = readonly [en: string, ar: string];

/** The name of a sound and the one thing it is for. */
export const SOUND_LABELS: Record<SoundName, { name: Pair; use: Pair }> = {
  tap: { name: ["Tap", "نقرة"], use: ["A light touch on any control", "لمسة خفيفة على أي عنصر"] },
  press: { name: ["Press", "ضغطة"], use: ["A physical button", "زر مادي"] },
  type: { name: ["Type", "كتابة"], use: ["A keystroke", "ضغطة مفتاح"] },
  select: {
    name: ["Select", "اختيار"],
    use: ["A tab, a segment or a menu choice", "تبويب أو قطاع أو خيار في قائمة"],
  },
  switch: { name: ["Switch", "مفتاح"], use: ["A rocker switch", "مفتاح تبديل ميكانيكي"] },
  toggleOn: { name: ["Toggle on", "تشغيل"], use: ["Something turned on", "شيء يُشغَّل"] },
  toggleOff: { name: ["Toggle off", "إيقاف"], use: ["Something turned off", "شيء يُوقَف"] },
  tick: {
    name: ["Tick", "طقطقة"],
    use: ["One step of a slider or a counter", "خطوة واحدة في شريط تمرير أو عدّاد"],
  },
  whisper: { name: ["Whisper", "همس"], use: ["A hint on hover", "تلميح عند التمرير"] },
  snap: { name: ["Snap", "التقاط"], use: ["Snapping to a grid or a magnet", "الالتصاق بشبكة"] },
  lift: { name: ["Lift", "رفع"], use: ["Picking an item up to drag it", "رفع عنصر لسحبه"] },
  drop: { name: ["Drop", "إفلات"], use: ["Dropping an item in place", "إفلات عنصر في مكانه"] },
  dock: { name: ["Dock", "إرساء"], use: ["Pinning a panel or a window", "تثبيت لوحة أو نافذة"] },

  open: {
    name: ["Open", "فتح"],
    use: ["A dialog, a popover or a menu opening", "فتح نافذة أو قائمة منبثقة"],
  },
  close: { name: ["Close", "إغلاق"], use: ["The same surface closing", "إغلاق السطح نفسه"] },
  expand: {
    name: ["Expand", "توسيع"],
    use: ["An accordion or a card opening out", "انفتاح أكورديون أو بطاقة"],
  },
  collapse: {
    name: ["Collapse", "طيّ"],
    use: ["A panel folding away", "انطواء لوحة"],
  },
  navigate: {
    name: ["Navigate", "تنقّل"],
    use: ["Moving between pages or steps", "الانتقال بين صفحات أو خطوات"],
  },
  swipe: {
    name: ["Swipe", "سحب"],
    use: ["A gesture, a carousel or a page turn", "إيماءة أو شريط صور أو قلب صفحة"],
  },
  reveal: {
    name: ["Reveal", "إظهار"],
    use: ["Showing a hidden value, like a password", "إظهار قيمة مخفية مثل كلمة المرور"],
  },
  dismiss: {
    name: ["Dismiss", "تجاهل"],
    use: ["Sending a toast or a notice away", "صرف تنبيه أو إشعار"],
  },

  success: {
    name: ["Success", "نجاح"],
    use: ["A saved or finished action", "عملية حُفظت أو اكتملت"],
  },
  error: { name: ["Error", "خطأ"], use: ["A failed action", "عملية فشلت"] },
  warning: {
    name: ["Warning", "تحذير"],
    use: ["A heads-up that needs a look", "تنبيه يحتاج نظرة"],
  },
  notify: { name: ["Notify", "إشعار"], use: ["A new message or a toast", "رسالة جديدة أو تنبيه"] },
  ping: { name: ["Ping", "رنّة"], use: ["A mention or live activity", "إشارة أو نشاط مباشر"] },
  check: { name: ["Check", "إنجاز"], use: ["Checking off a task", "إنجاز مهمة"] },
  bell: {
    name: ["Bell", "جرس"],
    use: ["An alarm, a timer or a reminder", "منبّه أو مؤقّت أو تذكير"],
  },
  chime: { name: ["Chime", "رنين"], use: ["A milestone or a completion", "إنجاز مرحلة أو اكتمال"] },
  timer: {
    name: ["Timer", "مؤقّت"],
    use: ["A countdown or a metronome beat", "عدّ تنازلي أو نبضة إيقاع"],
  },
  buzz: {
    name: ["Buzz", "طنين"],
    use: ["Input that was refused", "مدخل مرفوض أو اصطدام بحد"],
  },

  copy: { name: ["Copy", "نسخ"], use: ["Copying to the clipboard", "النسخ إلى الحافظة"] },
  delete: { name: ["Delete", "حذف"], use: ["Removing an item", "إزالة عنصر"] },
  trash: { name: ["Trash", "سلة"], use: ["Discarding an item", "رمي عنصر في السلة"] },
  send: { name: ["Send", "إرسال"], use: ["Sending a message or an email", "إرسال رسالة أو بريد"] },
  receive: { name: ["Receive", "استلام"], use: ["An incoming reply", "ردّ وارد"] },
  refresh: { name: ["Refresh", "تحديث"], use: ["Pull to refresh or a feed update", "سحب للتحديث"] },
  lock: { name: ["Lock", "قفل"], use: ["Locking something", "قفل شيء"] },
  unlock: { name: ["Unlock", "فتح القفل"], use: ["Unlocking something", "فتح قفل شيء"] },
  connect: {
    name: ["Connect", "اتصال"],
    use: ["Linking an integration or a device", "ربط تكامل أو جهاز"],
  },
  disconnect: {
    name: ["Disconnect", "قطع الاتصال"],
    use: ["Unlinking an account or a device", "فك ربط حساب أو جهاز"],
  },

  coin: { name: ["Coin", "عملة"], use: ["A reward or a purchase", "مكافأة أو عملية شراء"] },
  star: { name: ["Star", "نجمة"], use: ["Starring or bookmarking", "تمييز بنجمة أو حفظ"] },
  heart: { name: ["Heart", "قلب"], use: ["A like or a favorite", "إعجاب أو تفضيل"] },
  burst: {
    name: ["Burst", "احتفال"],
    use: ["Confetti or a level up", "قصاصات احتفال أو مستوى جديد"],
  },
  pop: { name: ["Pop", "فرقعة"], use: ["A chip or a badge appearing", "ظهور وسم أو شارة"] },
  bubble: {
    name: ["Bubble", "فقاعة"],
    use: ["A chat bubble or a reaction", "فقاعة محادثة أو تفاعل"],
  },
  camera: { name: ["Camera", "كاميرا"], use: ["A photo taken", "التقاط صورة"] },
  shutter: { name: ["Shutter", "غالق"], use: ["A fast aperture snap", "إغلاق سريع للعدسة"] },
};

/** The groups of the page, in order, each with its sounds. */
export const SOUND_GROUPS: readonly {
  id: string;
  title: Pair;
  sounds: readonly SoundName[];
}[] = [
  {
    id: "touch",
    title: ["Touch and controls", "اللمس وعناصر التحكم"],
    sounds: [
      "tap",
      "press",
      "type",
      "select",
      "switch",
      "toggleOn",
      "toggleOff",
      "tick",
      "whisper",
      "snap",
      "lift",
      "drop",
      "dock",
    ],
  },
  {
    id: "surfaces",
    title: ["Surfaces and movement", "الأسطح والحركة"],
    sounds: ["open", "close", "expand", "collapse", "navigate", "swipe", "reveal", "dismiss"],
  },
  {
    id: "status",
    title: ["Status and alerts", "الحالة والتنبيهات"],
    sounds: [
      "success",
      "error",
      "warning",
      "notify",
      "ping",
      "check",
      "bell",
      "chime",
      "timer",
      "buzz",
    ],
  },
  {
    id: "actions",
    title: ["Actions", "الإجراءات"],
    sounds: [
      "copy",
      "delete",
      "trash",
      "send",
      "receive",
      "refresh",
      "lock",
      "unlock",
      "connect",
      "disconnect",
    ],
  },
  {
    id: "delight",
    title: ["Reward and play", "المكافأة واللعب"],
    sounds: ["coin", "star", "heart", "burst", "pop", "bubble", "camera", "shutter"],
  },
];

/** The words of the library on the page. */
export const SOUND_PAGE = {
  en: {
    region: "Sound library",
    columns: ["Sound", "Code", "For", "Length"],
    enabled: "Sound",
    volume: "Volume",
    search: "Find a sound",
    searchLabel: "Search the sounds",
    none: "No sound matches.",
    play: (name: string) => `Play ${name}`,
    copy: (name: string) => `Copy the code of ${name}`,
    copied: "Copied",
    failed: "Could not copy",
    count: (shown: number, total: number) => `${shown} of ${total} sounds`,
    off: "Sound is off. Turn it on to hear the library.",
    reducedMotion: "Your system asks for reduced motion, so the library is silent here.",
  },
  ar: {
    region: "مكتبة الأصوات",
    columns: ["الصوت", "الكود", "الاستخدام", "المدة"],
    enabled: "الصوت",
    volume: "مستوى الصوت",
    search: "ابحث عن صوت",
    searchLabel: "ابحث في الأصوات",
    none: "لا يوجد صوت مطابق.",
    play: (name: string) => `تشغيل ${name}`,
    copy: (name: string) => `نسخ كود ${name}`,
    copied: "تم النسخ",
    failed: "تعذّر النسخ",
    count: (shown: number, total: number) => `${shown} من ${total} صوتًا`,
    off: "الصوت مغلق. شغّله لتسمع المكتبة.",
    reducedMotion: "نظامك يطلب تقليل الحركة، فالمكتبة صامتة هنا.",
  },
} as const satisfies Record<Locale, unknown>;
