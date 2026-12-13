import { ScrollArea } from "@/components/okui/scroll-area";

const events = [
  "نجح البناء على main",
  "علّق كوفي على طلب الدمج",
  "اكتمل النشر على بيئة الاختبار",
  "فاتورة أكتوبر جاهزة",
  "أشارت إليك رين في خارطة الطريق",
  "ترحيل قاعدة البيانات مجدول",
  "انضم عضوان جديدان إلى الفريق",
  "الملخص الأمني للأسبوع",
];

// `maxHeight` lets the area grow with its content and scroll once it passes that height. With two
// events it is short; with eight it stops at 14rem.
export default function ScrollAreaMaxHeightExample() {
  return (
    <div className="flex w-72 max-w-full flex-col gap-4">
      {[2, 8].map((count) => (
        <ScrollArea key={count} label={`${count} أحداث`} maxHeight="14rem" bordered>
          <ul className="divide-y divide-border">
            {events.slice(0, count).map((event) => (
              <li key={event} className="px-4 py-3 text-sm">
                {event}
              </li>
            ))}
          </ul>
        </ScrollArea>
      ))}
    </div>
  );
}
