"use client";

import * as React from "react";

import { Label } from "@/components/okui/label";
import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

// `dismissible={false}` stops Escape and a press outside from closing the list, which is for a list
// that holds a choice that must be made. The refused attempt is reported to `onDismissAttempt`;
// a choice, a trigger deleted or the caret moving out of the match still end it.
export default function TriggerMenuDismissExample() {
  const outcome = useOutcome(); // @outcome
  const [attempts, setAttempts] = React.useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-dismiss">Message</Label>
      <TriggerMenu
        triggers={[{ char: "@", items: people }]}
        dismissible={false}
        onDismissAttempt={(details) => {
          setAttempts((count) => count + 1);
          outcome({ refused: details.reason }); // @outcome
        }}
      >
        <TriggerMenuInput
          id="trigger-menu-dismiss"
          fullWidth
          placeholder="Type @, then press Escape"
        />
      </TriggerMenu>
      <p className="text-sm text-muted-foreground" aria-label="Refused attempts">
        {attempts}
      </p>
    </div>
  );
}
