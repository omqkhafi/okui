"use client";

import { Button } from "@/components/okui/button";
import { Label } from "@/components/okui/label";
import { TriggerMenu, TriggerMenuHint, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome
import * as React from "react";

// An item with `arguments` asks for each one in order. Tab accepts the highlighted suggestion and
// moves on, Enter finishes once only optional arguments remain, and Backspace past an argument's
// start goes back. An argument with no `items` is free text. `after: "submit"` sends the form
// once the item is inserted.
const commands = [
  {
    value: "status",
    label: "status",
    arguments: [
      {
        name: "status",
        hint: "<status>",
        required: true,
        items: ["available", "busy", "away"],
      },
      {
        name: "until",
        hint: "[until]",
        items: ["30m", "1h", "4h", "today"],
        allowCustomValue: false,
      },
    ],
  },
  {
    value: "search",
    label: "search",
    arguments: [{ name: "query", hint: "<query>", required: true }],
  },
  { value: "away", label: "away", after: "submit" as const },
  { value: "clear", label: "clear" },
];

export default function TriggerMenuCommandsExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = React.useState<string>();
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("message")));
      }}
    >
      <Label htmlFor="trigger-menu-commands">Message</Label>
      <TriggerMenu
        triggers={[{ char: "/", boundary: "start", type: "command", items: commands }]}
        onSelect={
          (value, details) => outcome({ command: value, ...details.arguments }) // @outcome
        }
      >
        <TriggerMenuInput
          id="trigger-menu-commands"
          name="message"
          fullWidth
          placeholder="Type / for commands"
        />
        <TriggerMenuHint />
      </TriggerMenu>
      <div className="flex items-center gap-3">
        <Button type="submit">Send</Button>
        {sent ? <span className="text-sm text-muted-foreground">{sent}</span> : null}
      </div>
    </form>
  );
}
