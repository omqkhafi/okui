"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "Alpha" },
  { id: "2", title: "Beta" },
  { id: "3", title: "Gamma" },
];

// By default the field folds when the focus leaves it, unless it has text (`keepOpenWhenFilled`).
// Turn that off and it folds with its text kept, or turn `collapseOnBlur` off and only Escape folds
// it. `openOn="focus"` opens it as the button gets keyboard focus.
export default function ExpandingSearchBehaviorExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ExpandingSearch label="Keeps text open" items={ITEMS} />
      <ExpandingSearch label="Folds with its text" keepOpenWhenFilled={false} items={ITEMS} />
      <ExpandingSearch label="Folds on Escape only" collapseOnBlur={false} items={ITEMS} />
      <ExpandingSearch label="Opens on focus" openOn="focus" items={ITEMS} />
    </div>
  );
}
