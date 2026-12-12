"use client";

import { Clock01Icon } from "@hugeicons/core-free-icons";

import { ExpandingSearch } from "@/components/okui/expanding-search";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS = [
  { id: "1", title: "إعدادات الدفع", meta: "الفوترة" },
  { id: "2", title: "وسائل الدفع", meta: "الفوترة" },
  { id: "3", title: "أعضاء الفريق", meta: "مساحة العمل" },
  { id: "4", title: "الفرق والأدوار", meta: "مساحة العمل" },
];

const RECENT = [
  { id: "r1", title: "أعضاء الفريق", icon: <Icon icon={Clock01Icon} /> },
  { id: "r2", title: "الفواتير", icon: <Icon icon={Clock01Icon} /> },
];

// تُعرض `suggestions` تحت `suggestionsLabel` حين يأخذ الحقل التركيز قبل كتابة أي شيء، وتتنحى
// للنتائج بمجرد وجود نص.
export default function ExpandingSearchSuggestionsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingSearch
      label="ابحث في الإعدادات"
      items={ITEMS}
      suggestions={RECENT}
      suggestionsLabel="عمليات البحث الأخيرة"
      onSelect={outcome} // @outcome
    />
  );
}
