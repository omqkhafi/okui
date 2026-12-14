"use client";

import { Button } from "@/components/okui/button";
import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "Dashboard" },
  { id: "2", title: "Reports" },
  { id: "3", title: "Settings" },
];

// By default the field opens over what is beside it, so nothing moves. With `overlay={false}` the
// root itself grows, and the neighbors make room for it. Put the button last in a toolbar and the
// field opens toward the start, over the buttons.
export default function ExpandingSearchLayoutExample() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center gap-2 rounded-(--ok-radius-surface) border border-border p-2">
        <Button variant="secondary">Filter</Button>
        <Button variant="secondary">Export</Button>
        <div className="ms-auto">
          <ExpandingSearch anchor="end" label="Search, over the buttons" items={ITEMS} />
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-(--ok-radius-surface) border border-border p-2">
        <ExpandingSearch overlay={false} label="Search, in the flow" items={ITEMS} />
        <Button variant="secondary">Filter</Button>
        <Button variant="secondary">Export</Button>
      </div>
    </div>
  );
}
