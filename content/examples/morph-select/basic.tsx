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
    label: "Open",
    options: [
      { value: "backlog", label: "Backlog", icon: <Icon icon={CircleDashedIcon} /> },
      { value: "todo", label: "Todo", icon: <Icon icon={CircleIcon} /> },
      { value: "progress", label: "In progress", icon: <Icon icon={ClockIcon} /> },
    ],
  },
  {
    label: "Closed",
    options: [
      { value: "done", label: "Done", icon: <Icon icon={CheckCircleIcon} /> },
      { value: "canceled", label: "Canceled", icon: <Icon icon={CloseIcon} /> },
    ],
  },
];

// The trigger is the header of the list: the surface grows out of it, and folds back into it with
// the chosen label rolling in.
export default function MorphSelectBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <MorphSelect
      label="Status"
      items={status}
      defaultValue="progress"
      onValueChange={outcome} // @outcome
    />
  );
}
