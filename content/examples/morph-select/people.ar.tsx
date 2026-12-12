"use client";

import { UserIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { MorphSelect } from "@/components/okui/morph-select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const user = <Icon icon={UserIcon} />;

const people = [
  { value: "none", label: "غير مُسنَد" },
  { type: "separator" as const },
  {
    label: "التصميم",
    options: [
      { value: "emma", label: "إيمان العتيبي", icon: user, description: "مصممة منتجات" },
      { value: "jasmine", label: "ياسمين الحربي", icon: user, description: "مصممة هوية" },
    ],
  },
  {
    label: "الهندسة",
    options: [
      { value: "marcus", label: "خالد المطيري", icon: user, meta: "٣ مفتوحة" },
      { value: "olivia", label: "نورة السبيعي", icon: user, meta: "٥ مفتوحة" },
      { value: "nathan", label: "عبدالله الغامدي", icon: user, meta: "بعيد", disabled: true },
    ],
  },
];

// A row can have an icon, a second line, a trailing detail and be unavailable. The icon of the
// chosen one moves into the trigger.
export default function MorphSelectPeopleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <MorphSelect
      label="المسؤول"
      items={people}
      defaultValue="marcus"
      onValueChange={outcome} // @outcome
    />
  );
}
