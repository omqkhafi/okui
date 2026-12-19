"use client";

import { Select } from "@/components/okui/select";

const items = [
  { value: "a", label: "ألفا" },
  { value: "b", label: "بيتا" },
  { value: "c", label: "جاما" },
];

// The two looks every field has, and the focus halo, which is off unless asked for. The surface
// that grows is the same overlay whichever look the trigger has.
export default function MorphSelectLooksExample() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
      <Select morph label="هادئ" variant="soft" items={items} defaultValue="b" />
      <Select morph label="بلا صندوق" variant="bare" focusLine items={items} defaultValue="c" />
      <Select morph label="حلقة التركيز" focusRing items={items} defaultValue="a" />
    </div>
  );
}
