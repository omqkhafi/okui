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
    title: "نُشر على الإنتاج",
    dateTime: "2026-11-10T14:32",
    time: "اليوم، 2:32 م",
    description: "الإصدار 2.4.1 متاح في كل المناطق.",
  },
  {
    title: "نجحت الفحوصات",
    dateTime: "2026-11-10T14:20",
    time: "اليوم، 2:20 م",
    description: "312 اختبارًا وحد حجم الحزمة.",
  },
  {
    title: "دُمج طلب السحب",
    dateTime: "2026-11-10T13:58",
    time: "اليوم، 1:58 م",
    description: "دمج علي تخزين نتائج البحث مؤقتًا في الفرع الرئيسي.",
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
        إعادة العرض
      </Button>
      <Timeline key={run} animate aria-label="النشاط">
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
