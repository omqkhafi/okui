"use client";

import { Label } from "@/components/okui/label";
import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `after` says what happens once an item is chosen: `"compose"` closes the list (the default),
// `"continue"` keeps it open and lists the same trigger's items for the text typed next, which is
// how a path or a nested name is built one part at a time, and `"submit"` sends the form.
const places = [
  { value: "projects", label: "projects", after: "continue" as const },
  { value: "archive", label: "archive", after: "continue" as const },
  { value: "notes", label: "notes" },
  { value: "drafts", label: "drafts" },
];

export default function TriggerMenuContinueExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-continue">Location</Label>
      <TriggerMenu
        triggers={[{ char: "~", items: places, insert: (item) => `~${item.label}/` }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput
          id="trigger-menu-continue"
          fullWidth
          placeholder="Type ~ and choose a folder"
        />
      </TriggerMenu>
    </div>
  );
}
