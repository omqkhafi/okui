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
  {
    title: "Discover",
    dateTime: "2026-02",
    time: "February",
    description: "Interviews with ten teams.",
  },
  { title: "Define", dateTime: "2026-04", time: "April", description: "One problem to solve." },
  { title: "Build", dateTime: "2026-07", time: "July", description: "Weekly releases." },
  { title: "Ship", dateTime: "2026-10", time: "October", description: "Open to everyone." },
];

// Every marker sits on one line. `alternate` puts the events below the line, then above it.
export default function TimelineHorizontalAlignExample() {
  return (
    <Timeline orientation="horizontal" align="alternate" aria-label="Journey" className="w-full">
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
