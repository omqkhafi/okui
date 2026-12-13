import { ScrollArea } from "@/components/okui/scroll-area";

const messages = [
  { from: "هولس غرانت", subject: "قائمة التحقق لإطلاق الخميس" },
  { from: "إينيس مورو", subject: "نص صفحة الأسعار بعد التحديث" },
  { from: "كوفي مينساه", subject: "ملاحظات مراجعة التصميم" },
  { from: "رين تاكاهاشي", subject: "مسودة خارطة الطريق للربع الرابع" },
  { from: "توماش فويتشيك", subject: "رد: فشل النشر على بيئة الاختبار" },
  { from: "هولس غرانت", subject: "فواتير شهر أكتوبر" },
  { from: "إينيس مورو", subject: "تسجيلات مقابلات العملاء" },
  { from: "كوفي مينساه", subject: "أيقونات جديدة للوحة التحكم" },
  { from: "رين تاكاهاشي", subject: "جدول أعمال اللقاء السنوي" },
  { from: "توماش فويتشيك", subject: "خطة ترحيل قاعدة البيانات" },
];

// `native` keeps the browser's own scrollbars. Everything else still works: the state, the edge
// indicators, sticking to the end and the controller.
export default function ScrollAreaNativeExample() {
  return (
    <ScrollArea
      native
      edges="shadow"
      label="البريد الوارد"
      bordered
      className="h-64 w-80 max-w-full"
    >
      <ul>
        {messages.map((message) => (
          <li
            key={message.subject}
            className="flex flex-col border-b border-border px-4 py-2.5 last:border-b-0"
          >
            <span className="text-sm font-medium">{message.from}</span>
            <span className="text-sm text-muted-foreground">{message.subject}</span>
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
