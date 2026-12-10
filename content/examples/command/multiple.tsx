"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome
import * as React from "react";

const labels = [
  { value: "bug", label: "Bug" },
  { value: "docs", label: "Documentation" },
  { value: "feature", label: "Feature" },
  { value: "design", label: "Design" },
  { value: "question", label: "Question" },
];

// A Command runs commands; it has no chosen value of its own. To choose several, toggle your own
// state in `onSelect`, mark each one with `aria-checked` and draw the check yourself: the list
// stays open.
export default function CommandMultipleExample() {
  const outcome = useOutcome(); // @outcome
  const [chosen, setChosen] = React.useState<string[]>(["docs"]);
  React.useEffect(() => outcome(chosen), [chosen, outcome]); // @outcome
  const toggle = (value: string) =>
    setChosen((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  return (
    <Command className="max-w-md">
      <CommandInput placeholder="Filter labels…" />
      <CommandEmpty />
      <CommandList>
        {labels.map((label) => (
          <CommandItem
            key={label.value}
            value={label.value}
            label={label.label}
            aria-checked={chosen.includes(label.value)}
            onSelect={() => toggle(label.value)}
          >
            <span className="flex-1">{label.label}</span>
            {chosen.includes(label.value) ? <Icon icon={Tick02Icon} /> : null}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}
