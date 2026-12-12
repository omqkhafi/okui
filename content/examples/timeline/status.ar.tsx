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
    title: "تم تقديم الطلب",
    dateTime: "2026-11-01",
    time: "1 نوفمبر",
    description: "استلمنا طلبك.",
    status: "complete",
  },
  {
    value: "packed",
    title: "تم التجهيز",
    dateTime: "2026-11-02",
    time: "2 نوفمبر",
    description: "خرجت منتجاتك من الرف.",
    status: "complete",
  },
  {
    value: "shipped",
    title: "تم الشحن",
    dateTime: "2026-11-03",
    time: "3 نوفمبر",
    description: "في الطريق مع شركة الشحن.",
    status: "current",
  },
  {
    value: "delivered",
    title: "تم التسليم",
    dateTime: "2026-11-05",
    time: "5 نوفمبر",
    description: "متوقع يوم الخميس.",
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
        اذهب إلى الخطوة الحالية
      </Button>
      <Timeline aria-label="حالة الطلب" controller={controller}>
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
