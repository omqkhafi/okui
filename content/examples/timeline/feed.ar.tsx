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
    author: "علي",
    date: "2026-11-10",
    time: "10 نوفمبر",
    text: "أطلق تجربة الانضمام الجديدة.",
  },
  {
    id: 2,
    author: "سارة",
    date: "2026-11-10",
    time: "10 نوفمبر",
    text: "أصلحت اختبار الرفع المتقلب.",
  },
  {
    id: 3,
    author: "خالد",
    date: "2026-11-09",
    time: "9 نوفمبر",
    text: "نقل التوثيق إلى السمة الجديدة.",
  },
  { id: 4, author: "مريم", date: "2026-11-09", time: "9 نوفمبر", text: "كتبت قائمة تحقق الإطلاق." },
  { id: 5, author: "علي", date: "2026-11-08", time: "8 نوفمبر", text: "خفّض زمن البحث إلى النصف." },
  {
    id: 6,
    author: "سارة",
    date: "2026-11-07",
    time: "7 نوفمبر",
    text: "أضافت اختصارات لوحة المفاتيح إلى المحرر.",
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
      <Timeline feed busy={busy} aria-label="مستجدات الفريق">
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
        {busy ? "جارٍ التحميل…" : "تحميل المزيد"}
      </Button>
    </div>
  );
}
