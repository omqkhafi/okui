import {
  Timeline,
  TimelineConnector,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/okui/timeline";

const events = [
  { title: "الانطلاق", dateTime: "2026-03", time: "مارس" },
  { title: "التصميم", dateTime: "2026-05", time: "مايو" },
  { title: "التجريبية", dateTime: "2026-08", time: "أغسطس" },
  { title: "الإطلاق", dateTime: "2026-11", time: "نوفمبر" },
];

const LABELS = { start: "البداية", end: "النهاية", alternate: "بالتناوب" } as const;

// `align` puts the events after the line (start), before it (end), or one side then the other
// (alternate). In RTL the sides swap with the text.
export default function TimelineAlignExample() {
  return (
    <div className="grid w-full max-w-2xl gap-10 sm:grid-cols-2">
      {(["start", "end", "alternate"] as const).map((align) => (
        <div key={align} className="flex flex-col gap-3 sm:last:col-span-2">
          <p className="text-xs font-medium text-muted-foreground">{LABELS[align]}</p>
          <Timeline aria-label={LABELS[align]} align={align}>
            {events.map((event) => (
              <TimelineItem key={event.title}>
                <TimelineMarker />
                <TimelineConnector />
                <TimelineTitle>{event.title}</TimelineTitle>
                <TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
              </TimelineItem>
            ))}
          </Timeline>
        </div>
      ))}
    </div>
  );
}
