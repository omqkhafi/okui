"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "Alpha" },
  { id: "2", title: "Beta" },
];

// The sizes are the control tokens, so the button and the open field sit level with a Button or an
// Input of the same size.
export default function SearchInputSizesExample() {
  return (
    <div className="flex flex-col items-center gap-3">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <ExpandingInput key={size}>
          <SearchInput size={size} aria-label={`Search, ${size}`} items={ITEMS} />
        </ExpandingInput>
      ))}
    </div>
  );
}
