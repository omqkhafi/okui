"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "Alpha" },
  { id: "2", title: "Beta" },
];

// The same three looks and the same focus halo as every field: `variant` and `focusRing`. A
// disabled search stays a button that does nothing.
export default function ExpandingSearchVariantsExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ExpandingSearch label="Outline" variant="outline" items={ITEMS} />
      <ExpandingSearch label="Soft" variant="soft" items={ITEMS} />
      <ExpandingSearch label="Bare" variant="bare" items={ITEMS} />
      <ExpandingSearch label="With a halo" focusRing items={ITEMS} />
      <ExpandingSearch label="Disabled" disabled items={ITEMS} />
    </div>
  );
}
