"use client";

import { Select } from "@/components/okui/select";

const items = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
];

export default function MorphSelectStatesExample() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
      <Select morph label="Disabled" items={items} defaultValue="a" disabled />
      <Select morph label="Read only" items={items} defaultValue="b" readOnly />
      <Select morph label="Loading" items={items} defaultValue="c" loading />
      <Select morph label="Invalid" items={items} invalid placeholder="Required" />
    </div>
  );
}
