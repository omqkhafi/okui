"use client";

import { UserIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { MorphSelect } from "@/components/okui/morph-select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const user = <Icon icon={UserIcon} />;

const people = [
  { value: "none", label: "Unassigned" },
  { type: "separator" as const },
  {
    label: "Design",
    options: [
      { value: "emma", label: "Emma Collins", icon: user, description: "Product designer" },
      { value: "jasmine", label: "Jasmine Brooks", icon: user, description: "Brand designer" },
    ],
  },
  {
    label: "Engineering",
    options: [
      { value: "marcus", label: "Marcus Johnson", icon: user, meta: "3 open" },
      { value: "olivia", label: "Olivia Bennett", icon: user, meta: "5 open" },
      { value: "nathan", label: "Nathan Cole", icon: user, meta: "Away", disabled: true },
    ],
  },
];

// A row can have an icon, a second line, a trailing detail and be unavailable. The icon of the
// chosen one moves into the trigger.
export default function MorphSelectPeopleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <MorphSelect
      label="Assignee"
      items={people}
      defaultValue="marcus"
      onValueChange={outcome} // @outcome
    />
  );
}
