import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/okui/timeline";

const milestones = [
  { title: "الانطلاق", dateTime: "2026-01", time: "يناير", description: "النطاق والفريق." },
  { title: "مراجعة التصميم", dateTime: "2026-03", time: "مارس", description: "اعتماد الشاشات." },
  {
    title: "النسخة التجريبية",
    dateTime: "2026-06",
    time: "يونيو",
    description: "دخول أول العملاء.",
  },
  { title: "الإطلاق", dateTime: "2026-09", time: "سبتمبر", description: "متاح للجميع." },
];

// The sideways arrow keys move between events (they swap in RTL), and `loop={false}`
// stops at either end.
export default function TimelineHorizontalExample() {
  return (
    <Timeline orientation="horizontal" loop={false} aria-label="خارطة الطريق" className="w-full">
      {milestones.map((milestone) => (
        <TimelineItem key={milestone.title}>
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>{milestone.title}</TimelineTitle>
          <TimelineTime dateTime={milestone.dateTime}>{milestone.time}</TimelineTime>
          <TimelineDescription>{milestone.description}</TimelineDescription>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
