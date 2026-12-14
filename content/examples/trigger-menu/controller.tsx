"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Label } from "@/components/okui/label";
import {
  TriggerMenu,
  TriggerMenuInput,
  createTriggerMenuController,
} from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
];

// A controller opens the list from anywhere, inserts text at the caret and reads the current
// match. `open()` types the trigger at the caret and resolves once the list closes. The buttons
// keep the field's focus: a press on them must not take it.
export default function TriggerMenuControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [menu] = React.useState(createTriggerMenuController);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-controller">Message</Label>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onMouseDown={(event) => event.preventDefault()}
          onClick={async () => {
            const closed = await menu.open({ trigger: "@" });
            outcome({ closed: closed.reason }); // @outcome
          }}
        >
          Mention
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => menu.insert(new Date().toLocaleDateString("en-US"))}
        >
          Insert date
        </Button>
      </div>
      <TriggerMenu controller={menu} triggers={[{ char: "@", items: people }]}>
        <TriggerMenuInput id="trigger-menu-controller" fullWidth placeholder="Write a message" />
      </TriggerMenu>
    </div>
  );
}
