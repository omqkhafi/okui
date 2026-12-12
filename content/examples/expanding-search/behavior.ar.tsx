"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "ألفا" },
  { id: "2", title: "بيتا" },
  { id: "3", title: "غاما" },
];

// افتراضيًا ينطوي الحقل حين يغادره التركيز إلا إذا كان فيه نص (`keepOpenWhenFilled`). عطّل ذلك
// فينطوي ويحتفظ بنصه، أو عطّل `collapseOnBlur` فلا ينطويه إلا Escape. و`openOn="focus"` يفتحه
// حين يأخذ الزر تركيز لوحة المفاتيح.
export default function ExpandingSearchBehaviorExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ExpandingSearch label="يبقى مفتوحًا بنصه" items={ITEMS} />
      <ExpandingSearch label="ينطوي بنصه" keepOpenWhenFilled={false} items={ITEMS} />
      <ExpandingSearch label="ينطوي بـ Escape فقط" collapseOnBlur={false} items={ITEMS} />
      <ExpandingSearch label="يفتح بالتركيز" openOn="focus" items={ITEMS} />
    </div>
  );
}
