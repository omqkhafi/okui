"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ExpandingSearch } from "@/components/okui/expanding-search";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS = [
  { id: "1", title: "التنبيهات" },
  { id: "2", title: "سجل التدقيق" },
  { id: "3", title: "مفاتيح الواجهة" },
];

// `open` و`value` بيد الصفحة. و`onOpenChange` يذكر أيضًا سبب رغبة الحقل في الفتح أو الانطواء: ضغطة
// أو تركيز أو اختصار أو Escape أو خروج التركيز أو اختيار نتيجة.
export default function ExpandingSearchControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ExpandingSearch
        label="ابحث في الإعدادات"
        items={ITEMS}
        open={open}
        onOpenChange={setOpen}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          outcome(next); // @outcome
        }}
      />
      <Button variant="secondary" size="sm" onClick={() => setOpen((on) => !on)}>
        {open ? "اطوِه" : "افتحه"}
      </Button>
      <Button variant="secondary" size="sm" onClick={() => setValue("ال")}>
        اكتب «ال»
      </Button>
    </div>
  );
}
