"use client";

import { useState } from "react";

import { ScrollArea, type ScrollAreaEdges } from "@/components/okui/scroll-area";

const items = Array.from({ length: 24 }, (_, index) => `العنصر ${index + 1}`);

// `onEdgeChange` runs once on mount and then whenever the content starts or stops continuing past
// an edge, with `{ top, bottom, start, end }`. It is the signal for a "more below" hint.
export default function ScrollAreaEdgeChangeExample() {
  const [edges, setEdges] = useState<ScrollAreaEdges>({
    top: false,
    bottom: false,
    start: false,
    end: false,
  });
  return (
    <div className="flex w-56 max-w-full flex-col gap-2">
      <ScrollArea label="العناصر" bordered className="h-56" onEdgeChange={setEdges}>
        <ul className="p-3">
          {items.map((item) => (
            <li key={item} className="py-1.5 text-sm">
              {item}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {edges.bottom ? "المزيد تحت" : "انتهت القائمة"}
        {edges.top ? " · والمزيد فوق" : ""}
      </p>
    </div>
  );
}
