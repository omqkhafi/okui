"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ExpandingSearch } from "@/components/okui/expanding-search";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS = [
  { id: "1", title: "Alerts" },
  { id: "2", title: "Audit log" },
  { id: "3", title: "API keys" },
];

// `open` and `value` are the page's. `onOpenChange` also says why the field wants to open or fold:
// a press, the focus, a shortcut, Escape, the focus leaving, or a result being chosen.
export default function ExpandingSearchControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ExpandingSearch
        label="Search settings"
        items={ITEMS}
        open={open}
        onOpenChange={setOpen}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          outcome(next); // @outcome
        }}
      />
      <Button variant="secondary" size="sm" onClick={() => setOpen((on) => !on)}>
        {open ? "Fold it" : "Open it"}
      </Button>
      <Button variant="secondary" size="sm" onClick={() => setValue("al")}>
        Type “al”
      </Button>
    </div>
  );
}
