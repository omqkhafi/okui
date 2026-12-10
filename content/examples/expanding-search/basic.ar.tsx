"use client";

import { File01Icon, Folder01Icon } from "@hugeicons/core-free-icons";

import { ExpandingSearch, type ExpandingSearchItem } from "@/components/okui/expanding-search";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS: ExpandingSearchItem[] = [
  {
    id: "p1",
    title: "تهيئة التطبيق للجوال",
    meta: "النمو · الموعد 3 نوفمبر",
    group: "المشاريع",
    icon: <Icon icon={Folder01Icon} />,
  },
  {
    id: "p2",
    title: "موقع آرك",
    meta: "التصميم · حُدّث اليوم",
    group: "المشاريع",
    icon: <Icon icon={Folder01Icon} />,
  },
  {
    id: "d1",
    title: "نص صفحة الأسعار",
    meta: "التسويق · عُدّل 20 سبتمبر",
    group: "المستندات",
    keywords: ["الباقات"],
    icon: <Icon icon={File01Icon} />,
  },
  {
    id: "d2",
    title: "رموز الحركة",
    meta: "نظام التصميم",
    group: "المستندات",
    keywords: ["نابض", "تسارع"],
    icon: <Icon icon={File01Icon} />,
  },
];

// النتائج التي لها `group` تُعرض تحت عنوانه. يستلم `onSelect` العنصر الذي اختاره الشخص، ثم يُمسح
// النص وينطوي الحقل إلى الزر.
export default function ExpandingSearchBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingSearch
      label="ابحث في المشاريع والمستندات"
      items={ITEMS}
      onSelect={outcome} // @outcome
    />
  );
}
