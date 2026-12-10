import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/okui/timeline";

const releases = [
  {
    title: "الإصدار 2.4",
    dateTime: "2026-10-28",
    time: "28 أكتوبر",
    description: "بحث أسرع ورفع يمكن استئنافه.",
    changes: ["يطابق البحث الآن محتوى الملفات لا أسماءها فقط.", "يُستأنف الرفع بعد انقطاع الاتصال."],
  },
  {
    title: "الإصدار 2.3",
    dateTime: "2026-09-30",
    time: "30 سبتمبر",
    description: "روابط مشاركة وشريط جانبي جديد.",
    changes: [
      "تتذكر روابط المشاركة المجلد الذي فُتحت منه.",
      "ينطوي الشريط الجانبي إلى أيقونات على الشاشات الضيقة.",
    ],
  },
  {
    title: "الإصدار 2.2",
    dateTime: "2026-08-26",
    time: "26 أغسطس",
    description: "الوضع الداكن يتبع نظامك.",
    changes: ["يتبع الوضع الداكن إعداد النظام.", "الصور الرمزية أوضح."],
  },
];

// A Collapsible inside an event goes to the content side on its own. Its trigger is a button in
// the event, so Tab reaches it after the event, and the arrow keys still move between events.
export default function TimelineDetailsExample() {
  return (
    <Timeline aria-label="سجل التغييرات" className="w-full max-w-md">
      {releases.map((release) => (
        <TimelineItem key={release.title}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>{release.title}</TimelineTitle>
          <TimelineTime dateTime={release.dateTime}>{release.time}</TimelineTime>
          <TimelineDescription>{release.description}</TimelineDescription>
          <Collapsible>
            <CollapsibleTrigger>ما الذي تغيّر</CollapsibleTrigger>
            <CollapsiblePanel>
              <ul className="flex list-disc flex-col gap-1 ps-4 text-muted-foreground">
                {release.changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            </CollapsiblePanel>
          </Collapsible>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
