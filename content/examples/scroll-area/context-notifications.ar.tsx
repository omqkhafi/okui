import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { ScrollArea } from "@/components/okui/scroll-area";

const items = [
  { title: "نجح البناء", detail: "main · قبل دقيقتين", tag: "CI" },
  { title: "تعليق جديد على طلب الدمج", detail: "كوفي مينساه · قبل 14 دقيقة", tag: "مراجعة" },
  { title: "اكتمل النشر على بيئة الاختبار", detail: "v1.12.0 · قبل ساعة", tag: "نشر" },
  { title: "فاتورة أكتوبر جاهزة", detail: "الفوترة · قبل 3 ساعات", tag: "فوترة" },
  { title: "أشار إليك رين تاكاهاشي", detail: "خارطة الربع الرابع · أمس", tag: "إشارة" },
  { title: "ترحيل قاعدة البيانات مجدول", detail: "الجمعة، 02:00 · أمس", tag: "عمليات" },
  { title: "انضم عضوان جديدان إلى الفريق", detail: "التصميم · قبل يومين", tag: "الفريق" },
  { title: "الملخص الأمني للأسبوع", detail: "الأمان · قبل 3 أيام", tag: "أمان" },
];

// A card whose list scrolls while its header stays: the card has a height, the list takes the rest,
// and a fade marks that there is more below.
export default function ScrollAreaContextNotificationsExample() {
  return (
    <Card className="h-96 w-96 max-w-full">
      <CardHeader>
        <CardTitle>الإشعارات</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1">
        <ScrollArea edges="fade" label="الإشعارات" className="h-full">
          <ul className="flex flex-col divide-y divide-border">
            {items.map((item) => (
              <li key={item.title} className="flex items-start justify-between gap-3 py-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{item.title}</span>
                  <span className="text-sm text-muted-foreground">{item.detail}</span>
                </div>
                <Badge variant="secondary">{item.tag}</Badge>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
