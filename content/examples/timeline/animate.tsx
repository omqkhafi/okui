"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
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
    title: "Deployed to production",
    dateTime: "2026-11-10T14:32",
    time: "Today, 2:32 PM",
    description: "Version 2.4.1 is live in every region.",
  },
  {
    title: "Checks passed",
    dateTime: "2026-11-10T14:20",
    time: "Today, 2:20 PM",
    description: "312 tests and the bundle size budget.",
  },
  {
    title: "Pull request merged",
    dateTime: "2026-11-10T13:58",
    time: "Today, 1:58 PM",
    description: "Ada merged Cache search results into main.",
  },
];

// `animate` brings the events in one after another when the timeline scrolls into view. Under
// reduced motion it is off. Changing the key mounts the timeline again, to see it once more.
export default function TimelineAnimateExample() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => setRun((n) => n + 1)}
      >
        Replay
      </Button>
      <Timeline key={run} animate aria-label="Activity">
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
    </div>
  );
}
