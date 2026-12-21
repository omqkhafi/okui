"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS = [
  { id: "1", title: "التنبيهات" },
  { id: "2", title: "سجل التدقيق" },
  { id: "3", title: "مفاتيح الواجهة" },
];

// `expanded` و`value` بيد الصفحة. و`onExpandedChange` يذكر أيضًا سبب رغبة الحقل في الفتح أو الانطواء: ضغطة
// أو تركيز أو اختصار أو Escape أو خروج التركيز أو اختيار نتيجة.
export default function SearchInputControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  return (
    <div className="flex flex-col items-center gap-3">
      <ExpandingInput expanded={open} onExpandedChange={(next) => setOpen(next)}>
        <SearchInput
          aria-label="ابحث في الإعدادات"
          items={ITEMS}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            outcome(next); // @outcome
          }}
        />
      </ExpandingInput>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="secondary" size="sm" onClick={() => setOpen((on) => !on)}>
          {open ? "اطوِه" : "افتحه"}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setValue("ال")}>
          اكتب «ال»
        </Button>
      </div>
    </div>
  );
}
