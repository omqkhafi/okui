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

const updates = [
  {
    id: 1,
    author: "Ada",
    date: "2026-11-10",
    time: "Nov 10",
    text: "Shipped the new onboarding flow.",
  },
  {
    id: 2,
    author: "Grace",
    date: "2026-11-10",
    time: "Nov 10",
    text: "Fixed the flaky upload test.",
  },
  {
    id: 3,
    author: "Linus",
    date: "2026-11-09",
    time: "Nov 9",
    text: "Moved the docs to the new theme.",
  },
  {
    id: 4,
    author: "Margaret",
    date: "2026-11-09",
    time: "Nov 9",
    text: "Wrote the launch checklist.",
  },
  { id: 5, author: "Ada", date: "2026-11-08", time: "Nov 8", text: "Cut search latency in half." },
  {
    id: 6,
    author: "Grace",
    date: "2026-11-07",
    time: "Nov 7",
    text: "Added keyboard shortcuts to the editor.",
  },
];

const PAGE = 3;

// A feed is for a long list that grows: each event becomes an article with its place and the
// count, Page Down and Page Up move between them, and `busy` tells a screen reader to wait.
export default function TimelineFeedExample() {
  const [count, setCount] = useState(PAGE);
  const [busy, setBusy] = useState(false);

  function loadMore() {
    setBusy(true);
    setTimeout(() => {
      setCount((current) => current + PAGE);
      setBusy(false);
    }, 600);
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Timeline feed busy={busy} aria-label="Team updates">
        {updates.slice(0, count).map((update) => (
          <TimelineItem key={update.id}>
            <TimelineMarker />
            <TimelineConnector />
            <TimelineTitle>{update.author}</TimelineTitle>
            <TimelineTime dateTime={update.date}>{update.time}</TimelineTime>
            <TimelineDescription>{update.text}</TimelineDescription>
          </TimelineItem>
        ))}
      </Timeline>
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        disabled={busy || count >= updates.length}
        onClick={loadMore}
      >
        {busy ? "Loading…" : "Load more"}
      </Button>
    </div>
  );
}
