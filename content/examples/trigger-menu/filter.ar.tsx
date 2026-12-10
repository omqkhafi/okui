"use client";

import * as React from "react";

import { Label } from "@/components/okui/label";
import { Select, SelectTrigger } from "@/components/okui/select";
import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي" },
];

const modes = [
  { value: "default", label: "الافتراضي" },
  { value: "contains", label: "يحتوي" },
  { value: "startsWith", label: "يبدأ بـ" },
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
        <SelectTrigger aria-label="المرشِّح" />
      </Select>
      <div className="flex flex-col gap-2">
        <Label htmlFor="trigger-menu-filter">الرسالة</Label>
        <TriggerMenu
          key={mode}
          triggers={[trigger]}
          onSelect={outcome} // @outcome
        >
          <TriggerMenuInput id="trigger-menu-filter" fullWidth placeholder="اكتب @احمد لتجد أحمد" />
        </TriggerMenu>
      </div>
    </div>
  );
}
