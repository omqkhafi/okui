"use client";

import {
  CheckmarkCircle02Icon,
  CircleIcon,
  Clock01Icon,
  DashedLineCircleIcon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { MorphSelect } from "@/components/okui/morph-select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const status = [
  {
    label: "Open",
    options: [
      { value: "backlog", label: "Backlog", icon: <Icon icon={DashedLineCircleIcon} /> },
      { value: "todo", label: "Todo", icon: <Icon icon={CircleIcon} /> },
      { value: "progress", label: "In progress", icon: <Icon icon={Clock01Icon} /> },
    ],
  },
  {
    label: "Closed",
    options: [
      { value: "done", label: "Done", icon: <Icon icon={CheckmarkCircle02Icon} /> },
      { value: "canceled", label: "Canceled", icon: <Icon icon={Cancel01Icon} /> },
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
