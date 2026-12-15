"use client";

import { ScrollArea } from "@/components/okui/scroll-area";
import { useOutcome } from "@/docs/outcome"; // @outcome

const items = Array.from({ length: 24 }, (_, index) => `العنصر ${index + 1}`);

// `onEdgeChange` runs once on mount and then whenever the content starts or stops continuing past
// an edge, with `{ top, bottom, start, end }`. It is the signal for a "more below" hint.
export default function ScrollAreaEdgeChangeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-56 max-w-full flex-col gap-2">
      <ScrollArea
        label="العناصر"
        surface
        className="h-56"
        onEdgeChange={outcome} // @outcome
      >
        <ul className="p-3">
          {items.map((item) => (
            <li key={item} className="py-1.5 text-sm">
              {item}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
