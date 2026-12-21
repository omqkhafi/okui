"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "ألفا" },
  { id: "2", title: "بيتا" },
  { id: "3", title: "غاما" },
];

// افتراضيًا ينطوي الحقل حين يغادره التركيز إلا إذا كان فيه نص (`keepOpenWhenFilled`). عطّل ذلك
// فينطوي ويحتفظ بنصه، أو عطّل `collapseOnBlur` فلا ينطويه إلا Escape. و`openOn="focus"` يفتحه
// حين يأخذ الزر تركيز لوحة المفاتيح.
export default function SearchInputBehaviorExample() {
  return (
    <div className="flex flex-col items-center gap-3">
      <ExpandingInput>
        <SearchInput aria-label="يبقى مفتوحًا بنصه" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput keepOpenWhenFilled={false}>
        <SearchInput aria-label="ينطوي بنصه" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput collapseOnBlur={false}>
        <SearchInput aria-label="ينطوي بـ Escape فقط" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput openOn="focus">
        <SearchInput aria-label="يفتح بالتركيز" items={ITEMS} />
      </ExpandingInput>
    </div>
  );
}
