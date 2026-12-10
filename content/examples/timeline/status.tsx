"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  createTimelineController,
  type TimelineStatus,
} from "@/components/okui/timeline";

const steps: {
  value: string;
  title: string;
  dateTime: string;
  time: string;
  description: string;
  status: TimelineStatus;
}[] = [
  {
    value: "placed",
    title: "Order placed",
    dateTime: "2026-11-01",
    time: "Nov 1",
    description: "We received your order.",
    status: "complete",
  },
  {
    value: "packed",
    title: "Packed",
    dateTime: "2026-11-02",
    time: "Nov 2",
    description: "Your items left the shelf.",
    status: "complete",
  },
  {
    value: "shipped",
    title: "Shipped",
    dateTime: "2026-11-03",
    time: "Nov 3",
    description: "On its way with the carrier.",
    status: "current",
  },
  {
    value: "delivered",
    title: "Delivered",
    dateTime: "2026-11-05",
    time: "Nov 5",
    description: "Expected by Thursday.",
    status: "upcoming",
  },
];

// The current step takes the tab stop first, and a screen reader hears each status after the
// title. The controller moves focus to a step from anywhere.
export default function TimelineStatusExample() {
  const [controller] = useState(() => createTimelineController());
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => controller.focus("shipped")}
      >
        Go to the current step
      </Button>
      <Timeline aria-label="Order status" controller={controller}>
        {steps.map((step) => (
          <TimelineItem key={step.value} value={step.value} status={step.status}>
            <TimelineMarker>
              {step.status === "complete" && <Icon icon={Tick02Icon} />}
            </TimelineMarker>
            <TimelineConnector />
            <TimelineTitle>{step.title}</TimelineTitle>
            <TimelineTime dateTime={step.dateTime}>{step.time}</TimelineTime>
            <TimelineDescription>{step.description}</TimelineDescription>
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  );
}
