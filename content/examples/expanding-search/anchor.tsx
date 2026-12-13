"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "Overview" },
  { id: "2", title: "Orders" },
  { id: "3", title: "Customers" },
];

// With `fill` the root takes the whole row and the open field grows inside it. `anchor` says where
// the button sits: at the start, in the middle, or at the end. The field grows away from it, and
// the start and the end swap in an Arabic page.
export default function ExpandingSearchAnchorExample() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="rounded-(--ok-radius-surface) border border-border p-2">
        <ExpandingSearch fill anchor="start" label="Search, from the start" items={ITEMS} />
      </div>
      <div className="rounded-(--ok-radius-surface) border border-border p-2">
        <ExpandingSearch fill anchor="center" label="Search, from the middle" items={ITEMS} />
      </div>
      <div className="rounded-(--ok-radius-surface) border border-border p-2">
        <ExpandingSearch fill anchor="end" label="Search, from the end" items={ITEMS} />
      </div>
    </div>
  );
}
