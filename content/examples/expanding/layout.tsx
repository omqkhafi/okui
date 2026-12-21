"use client";

import { Button } from "@/components/okui/button";
import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "Dashboard" },
  { id: "2", title: "Reports" },
  { id: "3", title: "Settings" },
];

// By default the field opens over what is beside it, so nothing moves. With `overlay={false}` the
// root itself grows, and the neighbors make room for it. Put the button last in a toolbar and the
// field opens toward the start, over the buttons.
export default function SearchInputLayoutExample() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center gap-2 rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <Button variant="secondary">Filter</Button>
        <Button variant="secondary">Export</Button>
        <div className="ms-auto">
          <ExpandingInput expandFrom="end">
            <SearchInput aria-label="Search, over the buttons" items={ITEMS} />
          </ExpandingInput>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <ExpandingInput overlay={false}>
          <SearchInput aria-label="Search, in the flow" items={ITEMS} />
        </ExpandingInput>
        <Button variant="secondary">Filter</Button>
        <Button variant="secondary">Export</Button>
      </div>
    </div>
  );
}
