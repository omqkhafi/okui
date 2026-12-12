"use client";

import { useState } from "react";

import { ScrollArea } from "@/components/okui/scroll-area";

const PAGE = 15;

// `onReachEnd` runs once as the view arrives at the end, which is where the next page loads. It
// runs again after the content grows and the view reaches the new end. `onReachStart` is the same
// for the start, and `onScroll` runs on every scroll.
export default function ScrollAreaEventsExample() {
  const [count, setCount] = useState(PAGE);
  const [loading, setLoading] = useState(false);

  const loadMore = () => {
    if (loading) return;
    setLoading(true);
    setTimeout(() => {
      setCount((current) => current + PAGE);
      setLoading(false);
    }, 600);
  };

  return (
    <div className="flex w-64 max-w-full flex-col gap-2">
      <ScrollArea label="الطلبات" bordered onReachEnd={loadMore} className="h-64">
        <ul className="p-2">
          {Array.from({ length: count }, (_, index) => (
            <li key={index} className="rounded-(--ok-radius-control) px-3 py-2 text-sm">
              الطلب رقم {1000 + index}
            </li>
          ))}
          {loading ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">جارٍ التحميل…</li>
          ) : null}
        </ul>
      </ScrollArea>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        تم تحميل {count} طلبًا
      </p>
    </div>
  );
}
