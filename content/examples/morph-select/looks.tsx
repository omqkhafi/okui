"use client";

import { MorphSelect } from "@/components/okui/morph-select";

const items = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
];

// The two looks every field has, and the focus halo, which is off unless asked for. The surface
// that grows is the same overlay whichever look the trigger has.
export default function MorphSelectLooksExample() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
      <MorphSelect label="Soft" variant="soft" items={items} defaultValue="b" />
      <MorphSelect label="Bare" variant="bare" focusLine items={items} defaultValue="c" />
      <MorphSelect label="Focus ring" focusRing items={items} defaultValue="a" />
    </div>
  );
}
