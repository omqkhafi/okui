"use client";

import { Icon } from "@/components/okui/icon";
import { MorphSelect } from "@/components/okui/morph-select";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { CircleIcon } from "@/lib/okui/icons/circle";
import { CircleDashedIcon } from "@/lib/okui/icons/circle-dashed";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { CloseIcon } from "@/lib/okui/icons/close";
import { useOutcome } from "@/docs/outcome"; // @outcome

const status = [
  {
    label: "مفتوحة",
    options: [
      { value: "backlog", label: "في الانتظار", icon: <Icon icon={CircleDashedIcon} /> },
      { value: "todo", label: "للتنفيذ", icon: <Icon icon={CircleIcon} /> },
      { value: "progress", label: "قيد التنفيذ", icon: <Icon icon={ClockIcon} /> },
    ],
  },
  {
    label: "مغلقة",
    options: [
      { value: "done", label: "مكتملة", icon: <Icon icon={CheckCircleIcon} /> },
      { value: "canceled", label: "ملغاة", icon: <Icon icon={CloseIcon} /> },
    ],
  },
];

// The trigger is the header of the list: the surface grows out of it, and folds back into it with
// the chosen label rolling in.
export default function MorphSelectBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <MorphSelect
      label="الحالة"
      items={status}
      defaultValue="progress"
      onValueChange={outcome} // @outcome
    />
  );
}
