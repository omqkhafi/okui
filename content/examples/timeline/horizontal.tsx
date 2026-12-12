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
  { title: "Kickoff", dateTime: "2026-01", time: "January", description: "Scope and team." },
  {
    title: "Design review",
    dateTime: "2026-03",
    time: "March",
    description: "Screens signed off.",
  },
  { title: "Beta", dateTime: "2026-06", time: "June", description: "First customers in." },
  { title: "Launch", dateTime: "2026-09", time: "September", description: "Open to everyone." },
];

// The sideways arrow keys move between events (they swap in RTL), and `loop={false}`
// stops at either end.
export default function TimelineHorizontalExample() {
  return (
    <Timeline orientation="horizontal" loop={false} aria-label="Roadmap" className="w-full">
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
