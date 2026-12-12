"use client";

import { MorphSelect } from "@/components/okui/morph-select";

const items = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
];

export default function MorphSelectStatesExample() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
      <MorphSelect label="Disabled" items={items} defaultValue="a" disabled />
      <MorphSelect label="Read only" items={items} defaultValue="b" readOnly />
      <MorphSelect label="Loading" items={items} defaultValue="c" loading />
      <MorphSelect label="Invalid" items={items} invalid placeholder="Required" />
    </div>
  );
}
