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
    title: "Version 2.4",
    dateTime: "2026-11-10",
    time: "November 10",
    description: "Faster search and resumable uploads.",
  },
  {
    title: "Version 2.3",
    dateTime: "2026-10-28",
    time: "October 28",
    description: "Shared links and a new sidebar.",
  },
  {
    title: "Version 2.2",
    dateTime: "2026-09-30",
    time: "September 30",
    description: "Dark mode follows your system.",
  },
];

// `render` changes the element of a part. A title that is a heading lets people move between the
// events by heading, and `statusLabel` says a status in your own words (or `false`, when the title
// already says it).
export default function TimelineHeadingExample() {
  return (
    <Timeline aria-label="Release notes" className="w-full max-w-md">
      {events.map((event, index) => (
        <TimelineItem
          key={event.title}
          status={index === 0 ? "current" : "complete"}
          statusLabel={index === 0 ? "latest" : false}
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
