"use client";

import { MorphSelect } from "@/components/okui/morph-select";

const items = [
  { value: "a", label: "ألفا" },
  { value: "b", label: "بيتا" },
  { value: "c", label: "جاما" },
];

// The three looks every field has, and the focus halo, which is off unless asked for. The surface
// grows from whichever look the trigger has.
export default function MorphSelectLooksExample() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
      <MorphSelect label="محدَّد" variant="outline" items={items} defaultValue="a" />
      <MorphSelect label="هادئ" variant="soft" items={items} defaultValue="b" />
      <MorphSelect label="بلا صندوق" variant="bare" items={items} defaultValue="c" />
      <MorphSelect label="حلقة التركيز" focusRing items={items} defaultValue="a" />
    </div>
  );
}
