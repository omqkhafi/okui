"use client";

import * as React from "react";

import { Label } from "@/components/okui/label";
import { TriggerMenu, TriggerMenuContent, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

// By default the list opens below the caret and flips to stay on screen. `side`, `align` and the
// offsets place it, and `anchor` positions it against another element. Here it opens under the
// whole field instead of at the caret, lined up with its end edge.
export default function TriggerMenuPositioningExample() {
  const outcome = useOutcome(); // @outcome
  const [field, setField] = React.useState<HTMLDivElement | null>(null);
  return (
    <div ref={setField} className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-position">Comment</Label>
      <TriggerMenu
        triggers={[{ char: "@", items: people }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput
          id="trigger-menu-position"
          fullWidth
          placeholder="Type @ to mention someone"
        />
        <TriggerMenuContent
          side="bottom"
          align="end"
          sideOffset={8}
          alignOffset={0}
          collisionPadding={16}
          anchor={field}
          keepMounted
        />
      </TriggerMenu>
    </div>
  );
}
