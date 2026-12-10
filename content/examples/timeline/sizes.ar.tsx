import {
  Timeline,
  TimelineConnector,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/okui/timeline";

const events = [
  { title: "أُنشئ", dateTime: "2026-11-01", time: "1 نوفمبر" },
  { title: "روجع", dateTime: "2026-11-02", time: "2 نوفمبر" },
  { title: "نُشر", dateTime: "2026-11-03", time: "3 نوفمبر" },
];

const LABELS = { sm: "صغير", default: "افتراضي", lg: "كبير" } as const;

export default function TimelineSizesExample() {
  return (
    <div className="grid w-full max-w-2xl gap-8 sm:grid-cols-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Timeline key={size} size={size} aria-label={LABELS[size]}>
          {events.map((event) => (
            <TimelineItem key={event.title}>
              <TimelineMarker />
              <TimelineConnector />
              <TimelineTitle>{event.title}</TimelineTitle>
              <TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
            </TimelineItem>
          ))}
        </Timeline>
      ))}
    </div>
  );
}
