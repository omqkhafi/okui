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
    label: "حالة",
    arguments: [
      {
        name: "status",
        hint: "<الحالة>",
        required: true,
        items: ["متاح", "مشغول", "غائب"],
      },
      {
        name: "until",
        hint: "[حتى]",
        items: ["نصف ساعة", "ساعة", "٤ ساعات", "اليوم"],
        allowCustomValue: false,
      },
    ],
  },
  {
    value: "search",
    label: "بحث",
    arguments: [{ name: "query", hint: "<النص>", required: true }],
  },
  { value: "away", label: "غياب", after: "submit" as const },
  { value: "clear", label: "مسح" },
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
      <Label htmlFor="trigger-menu-commands">الرسالة</Label>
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
          placeholder="اكتب / للأوامر"
        />
        <TriggerMenuHint />
      </TriggerMenu>
      <div className="flex items-center gap-3">
        <Button type="submit">إرسال</Button>
        {sent ? <span className="text-sm text-muted-foreground">{sent}</span> : null}
      </div>
    </form>
  );
}
