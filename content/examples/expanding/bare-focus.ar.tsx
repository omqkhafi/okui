"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput, type SearchInputItem } from "@/components/okui/search-input";

const ITEMS: SearchInputItem[] = [
  { id: "p1", title: "تهيئة التطبيق للجوال", group: "المشاريع" },
  { id: "p2", title: "موقع آرك", group: "المشاريع" },
];

function Option({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

// الحقل المجرد هو النص وحده، وحين يأخذ التركيز لا يعرض غير مؤشر الكتابة. استعمل ذلك حيث يدل المكان
// على أن النص قابل للتحرير؛ وفي غير ذلك امنحه `focusLine` (خط تحت النص) أو `focusRing` (صندوق
// مستدير وهالته)، أو استعمل `soft`.
export default function SearchInputBareFocusExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Option label="المؤشر فقط">
        <ExpandingInput defaultExpanded>
          <SearchInput variant="bare" aria-label="ابحث في المشاريع" items={ITEMS} />
        </ExpandingInput>
      </Option>
      <Option label="مع خط">
        <ExpandingInput defaultExpanded>
          <SearchInput variant="bare" focusLine aria-label="ابحث في المشاريع" items={ITEMS} />
        </ExpandingInput>
      </Option>
      <Option label="مع حلقة">
        <ExpandingInput defaultExpanded>
          <SearchInput variant="bare" focusRing aria-label="ابحث في المشاريع" items={ITEMS} />
        </ExpandingInput>
      </Option>
    </div>
  );
}
