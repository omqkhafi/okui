import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/okui/timeline";

const events = [
  {
    title: "نُشر على الإنتاج",
    dateTime: "2026-11-10T14:32",
    time: "اليوم، 2:32 م",
    description: "الإصدار 2.4.1 متاح في كل المناطق.",
  },
  {
    title: "نجحت الفحوصات",
    dateTime: "2026-11-10T14:20",
    time: "اليوم، 2:20 م",
    description: "312 اختبارًا وحد حجم الحزمة.",
  },
  {
    title: "دُمج طلب السحب",
    dateTime: "2026-11-10T13:58",
    time: "اليوم، 1:58 م",
    description: "دمج علي تخزين نتائج البحث مؤقتًا في الفرع الرئيسي.",
  },
  {
    title: "طُلبت المراجعة",
    dateTime: "2026-11-09T17:05",
    time: "أمس، 5:05 م",
    description: "طُلب من سارة وخالد المراجعة.",
  },
];

export default function TimelineOverviewExample() {
  return (
    <Timeline aria-label="النشاط" className="w-full max-w-md">
      {events.map((event) => (
        <TimelineItem key={event.title}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>{event.title}</TimelineTitle>
          <TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
          <TimelineDescription>{event.description}</TimelineDescription>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
