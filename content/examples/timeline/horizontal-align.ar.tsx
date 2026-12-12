import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/okui/timeline";

const stages = [
  { title: "الاستكشاف", dateTime: "2026-02", time: "فبراير", description: "مقابلات مع عشرة فرق." },
  { title: "التحديد", dateTime: "2026-04", time: "أبريل", description: "مشكلة واحدة نحلّها." },
  { title: "البناء", dateTime: "2026-07", time: "يوليو", description: "إصدارات أسبوعية." },
  { title: "الإطلاق", dateTime: "2026-10", time: "أكتوبر", description: "متاح للجميع." },
];

// Every marker sits on one line. `alternate` puts the events below the line, then above it.
export default function TimelineHorizontalAlignExample() {
  return (
    <Timeline orientation="horizontal" align="alternate" aria-label="الرحلة" className="w-full">
      {stages.map((stage) => (
        <TimelineItem key={stage.title}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>{stage.title}</TimelineTitle>
          <TimelineTime dateTime={stage.dateTime}>{stage.time}</TimelineTime>
          <TimelineDescription>{stage.description}</TimelineDescription>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
