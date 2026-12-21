"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "Alpha" },
  { id: "2", title: "Beta" },
];

// The same two looks and the same focus halo as every field: `variant` and `focusRing`. A
// disabled search stays a button that does nothing.
export default function SearchInputVariantsExample() {
  return (
    <div className="flex flex-col items-center gap-3">
      <ExpandingInput>
        <SearchInput aria-label="Soft" variant="soft" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput>
        <SearchInput aria-label="Bare" variant="bare" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput>
        <SearchInput aria-label="With a halo" focusRing items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput>
        <SearchInput aria-label="Disabled" disabled items={ITEMS} />
      </ExpandingInput>
    </div>
  );
}
