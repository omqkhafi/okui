"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "ألفا" },
  { id: "2", title: "بيتا" },
];

// الشكلان نفسهما وهالة التركيز نفسها كما في كل حقل: `variant` و`focusRing`. والبحث المعطّل يبقى
// زرًا لا يفعل شيئًا.
export default function SearchInputVariantsExample() {
  return (
    <div className="flex flex-col items-center gap-3">
      <ExpandingInput>
        <SearchInput aria-label="ناعم" variant="soft" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput>
        <SearchInput aria-label="مجرد" variant="bare" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput>
        <SearchInput aria-label="بهالة" focusRing items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput>
        <SearchInput aria-label="معطّل" disabled items={ITEMS} />
      </ExpandingInput>
    </div>
  );
}
