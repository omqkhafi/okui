"use client";

import { Button } from "@/components/okui/button";
import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "لوحة التحكم" },
  { id: "2", title: "التقارير" },
  { id: "3", title: "الإعدادات" },
];

// افتراضيًا يفتح الحقل فوق ما بجانبه فلا يتحرك شيء. ومع `overlay={false}` يكبر الجذر نفسه
// وتفسح العناصر المجاورة له المكان. ضع الزر أخيرًا في شريط أدوات فيفتح الحقل نحو البداية فوق الأزرار.
export default function SearchInputLayoutExample() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center gap-2 rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <Button variant="secondary">تصفية</Button>
        <Button variant="secondary">تصدير</Button>
        <div className="ms-auto">
          <ExpandingInput expandFrom="end">
            <SearchInput aria-label="بحث فوق الأزرار" items={ITEMS} />
          </ExpandingInput>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <ExpandingInput overlay={false}>
          <SearchInput aria-label="بحث داخل التدفق" items={ITEMS} />
        </ExpandingInput>
        <Button variant="secondary">تصفية</Button>
        <Button variant="secondary">تصدير</Button>
      </div>
    </div>
  );
}
