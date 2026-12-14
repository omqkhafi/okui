"use client";

import { Button } from "@/components/okui/button";
import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "لوحة التحكم" },
  { id: "2", title: "التقارير" },
  { id: "3", title: "الإعدادات" },
];

// افتراضيًا يفتح الحقل فوق ما بجانبه فلا يتحرك شيء. ومع `overlay={false}` يكبر الجذر نفسه
// وتفسح العناصر المجاورة له المكان. ضع الزر أخيرًا في شريط أدوات فيفتح الحقل نحو البداية فوق الأزرار.
export default function ExpandingSearchLayoutExample() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center gap-2 rounded-(--ok-radius-surface) border border-border p-2">
        <Button variant="secondary">تصفية</Button>
        <Button variant="secondary">تصدير</Button>
        <div className="ms-auto">
          <ExpandingSearch anchor="end" label="بحث فوق الأزرار" items={ITEMS} />
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-(--ok-radius-surface) border border-border p-2">
        <ExpandingSearch overlay={false} label="بحث داخل التدفق" items={ITEMS} />
        <Button variant="secondary">تصفية</Button>
        <Button variant="secondary">تصدير</Button>
      </div>
    </div>
  );
}
