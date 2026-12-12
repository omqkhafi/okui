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
    title: "الإصدار 2.4",
    dateTime: "2026-11-10",
    time: "10 نوفمبر",
    description: "بحث أسرع ورفع يمكن استئنافه.",
  },
  {
    title: "الإصدار 2.3",
    dateTime: "2026-10-28",
    time: "28 أكتوبر",
    description: "روابط مشاركة وشريط جانبي جديد.",
  },
  {
    title: "الإصدار 2.2",
    dateTime: "2026-09-30",
    time: "30 سبتمبر",
    description: "الوضع الداكن يتبع نظامك.",
  },
];

// `render` changes the element of a part. A title that is a heading lets people move between the
// events by heading, and `statusLabel` says a status in your own words (or `false`, when the title
// already says it).
export default function TimelineHeadingExample() {
  return (
    <Timeline aria-label="ملاحظات الإصدارات" className="w-full max-w-md">
      {events.map((event, index) => (
        <TimelineItem
          key={event.title}
          status={index === 0 ? "current" : "complete"}
          statusLabel={index === 0 ? "الأحدث" : false}
        >
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle render={<h3 />}>{event.title}</TimelineTitle>
          <TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
          <TimelineDescription>{event.description}</TimelineDescription>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
