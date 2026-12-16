import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";

const events = [
  {
    icon: CheckCircleIcon,
    status: "نجح",
    tone: "text-primary",
    title: "النشر إلى الإنتاج",
    detail: "اكتمل البناء 482 في دقيقتين.",
    time: "10:42",
  },
  {
    icon: AlertIcon,
    status: "فشل",
    tone: "text-destructive",
    title: "النسخ الاحتياطي الليلي",
    detail: "تعذّر الوصول إلى وعاء التخزين.",
    time: "03:00",
  },
  {
    icon: InfoCircleIcon,
    status: "مجدول",
    tone: "text-muted-foreground",
    title: "ترقية قاعدة البيانات",
    detail: "مخطط لها يوم الأحد، 01:00.",
    time: "الأحد",
  },
];

// An activity feed. The status is only the icon here, so each icon has an `aria-label` that says it,
// the same word a sighted person gets from its shape and color. The color is `currentColor`, set by
// a text class, so it is never the only sign.
export default function IconContextActivityExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>النشاط</CardTitle>
        <CardDescription>ما جرى في هذا المشروع اليوم.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {events.map((event) => (
            <li key={event.title} className="flex items-start gap-3 py-3">
              <Icon icon={event.icon} className={event.tone} aria-label={event.status} />
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-medium">{event.title}</span>
                <span className="text-sm text-muted-foreground">{event.detail}</span>
              </div>
              <Badge variant="secondary">{event.time}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
