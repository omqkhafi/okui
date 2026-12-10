"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "Alpha" },
  { id: "2", title: "Beta" },
];

// The sizes are the control tokens, so the button and the open field sit level with a Button or an
// Input of the same size.
export default function ExpandingSearchSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <ExpandingSearch key={size} size={size} label={`Search, ${size}`} items={ITEMS} />
      ))}
    </div>
  );
}
