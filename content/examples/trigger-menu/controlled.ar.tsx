"use client";

import * as React from "react";

import { Label } from "@/components/okui/label";
import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي" },
];

// `open` is whether the list is open, and it shows only while there is a match. `onOpenChange`
// says why it changed, `onQueryChange` reports the text after the trigger, and Escape dismisses
// a match. `shortcut` reopens it with the caret in it: Control+Space by default.
export default function TriggerMenuControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [reason, setReason] = React.useState("");
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-controlled">الرسالة</Label>
      <TriggerMenu
        triggers={[{ char: "@", items: people }]}
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next);
          setReason(details.reason);
          outcome({ open: next, reason: details.reason }); // @outcome
        }}
        onQueryChange={setQuery}
        shortcut="ctrl+j"
      >
        <TriggerMenuInput
          id="trigger-menu-controlled"
          fullWidth
          placeholder="اكتب @ ثم Escape ثم Control+J"
        />
      </TriggerMenu>
      <p className="text-sm text-muted-foreground">{open ? "مفتوحة" : "مغلقة"}</p>
      <p className="text-sm text-muted-foreground">
        “{query}” · {reason}
      </p>
    </div>
  );
}
