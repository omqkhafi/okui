"use client";

import * as React from "react";

import { Label } from "@/components/okui/label";
import { Select, SelectTrigger } from "@/components/okui/select";
import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

const modes = [
  { value: "default", label: "Default" },
  { value: "contains", label: "Contains" },
  { value: "startsWith", label: "Starts with" },
];
type Mode = "default" | "contains" | "startsWith";

// Without a `filter` a trigger narrows its items the way a Command does, ignoring case, accents and
// Arabic marks and folding every form of alef and hamza. `"contains"` and `"startsWith"` are the
// UI SDK's own, which fold case and Latin accents only, and a function returns a score or a boolean.
export default function TriggerMenuFilterExample() {
  const outcome = useOutcome(); // @outcome
  const [mode, setMode] = React.useState<Mode>("default");
  const trigger =
    mode === "default" ? { char: "@", items: people } : { char: "@", items: people, filter: mode };
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Select items={modes} value={mode} onValueChange={(next) => next && setMode(next as Mode)}>
        <SelectTrigger aria-label="Filter" />
      </Select>
      <div className="flex flex-col gap-2">
        <Label htmlFor="trigger-menu-filter">Message</Label>
        <TriggerMenu
          key={mode}
          triggers={[trigger]}
          onSelect={outcome} // @outcome
        >
          <TriggerMenuInput
            id="trigger-menu-filter"
            fullWidth
            placeholder="Type @ine to find Inès"
          />
        </TriggerMenu>
      </div>
    </div>
  );
}
