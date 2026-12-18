"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "ألفا" },
  { id: "2", title: "بيتا" },
];

// الشكلان نفسهما وهالة التركيز نفسها كما في كل حقل: `variant` و`focusRing`. والبحث المعطّل يبقى
// زرًا لا يفعل شيئًا.
export default function ExpandingSearchVariantsExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ExpandingSearch label="ناعم" variant="soft" items={ITEMS} />
      <ExpandingSearch label="مجرد" variant="bare" items={ITEMS} />
      <ExpandingSearch label="بهالة" focusRing items={ITEMS} />
      <ExpandingSearch label="معطّل" disabled items={ITEMS} />
    </div>
  );
}
