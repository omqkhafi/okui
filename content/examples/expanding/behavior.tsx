"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "Alpha" },
  { id: "2", title: "Beta" },
  { id: "3", title: "Gamma" },
];

// By default the field folds when the focus leaves it, unless it has text (`keepOpenWhenFilled`).
// Turn that off and it folds with its text kept, or turn `collapseOnBlur` off and only Escape folds
// it. `openOn="focus"` opens it as the button gets keyboard focus.
export default function SearchInputBehaviorExample() {
  return (
    <div className="flex flex-col items-center gap-3">
      <ExpandingInput>
        <SearchInput aria-label="Keeps text open" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput keepOpenWhenFilled={false}>
        <SearchInput aria-label="Folds with its text" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput collapseOnBlur={false}>
        <SearchInput aria-label="Folds on Escape only" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput openOn="focus">
        <SearchInput aria-label="Opens on focus" items={ITEMS} />
      </ExpandingInput>
    </div>
  );
}
