"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "Overview" },
  { id: "2", title: "Orders" },
  { id: "3", title: "Customers" },
];

// With `fill` the root takes the whole row and the open field grows inside it. `expandFrom` says
// where the button sits: at the start, in the middle, or at the end. The field grows away from it,
// and the start and the end swap in an Arabic page. The default is `auto`, which picks the side.
export default function SearchInputAnchorExample() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <ExpandingInput fill expandFrom="start">
          <SearchInput aria-label="Search, from the start" items={ITEMS} />
        </ExpandingInput>
      </div>
      <div className="rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <ExpandingInput fill expandFrom="center">
          <SearchInput aria-label="Search, from the middle" items={ITEMS} />
        </ExpandingInput>
      </div>
      <div className="rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <ExpandingInput fill expandFrom="end">
          <SearchInput aria-label="Search, from the end" items={ITEMS} />
        </ExpandingInput>
      </div>
    </div>
  );
}
