"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";
import { Icon } from "@/components/okui/icon";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS = [
  { id: "1", title: "إعدادات الدفع", meta: "الفوترة" },
  { id: "2", title: "وسائل الدفع", meta: "الفوترة" },
  { id: "3", title: "أعضاء الفريق", meta: "مساحة العمل" },
  { id: "4", title: "الفرق والأدوار", meta: "مساحة العمل" },
];

const RECENT = [
  { id: "r1", title: "أعضاء الفريق", icon: <Icon icon={ClockIcon} /> },
  { id: "r2", title: "الفواتير", icon: <Icon icon={ClockIcon} /> },
];

// تُعرض `recent` تحت `recentLabel` حين يأخذ الحقل التركيز قبل كتابة أي شيء، وتتنحى
// للنتائج بمجرد وجود نص.
export default function SearchInputSuggestionsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingInput>
      <SearchInput
        aria-label="ابحث في الإعدادات"
        items={ITEMS}
        recent={RECENT}
        recentLabel="عمليات البحث الأخيرة"
        onResultSelect={outcome} // @outcome
      />
    </ExpandingInput>
  );
}
