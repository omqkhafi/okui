"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS = [
  { id: "1", title: "Alerts" },
  { id: "2", title: "Audit log" },
  { id: "3", title: "API keys" },
];

// `expanded` and `value` are the page's. `onExpandedChange` also says why the field wants to open or
// fold: a press, the focus, a shortcut, Escape, the focus leaving, or a result being chosen.
export default function SearchInputControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  return (
    <div className="flex flex-col items-center gap-3">
      <ExpandingInput expanded={open} onExpandedChange={(next) => setOpen(next)}>
        <SearchInput
          aria-label="Search settings"
          items={ITEMS}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            outcome(next); // @outcome
          }}
        />
      </ExpandingInput>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="secondary" size="sm" onClick={() => setOpen((on) => !on)}>
          {open ? "Fold it" : "Open it"}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setValue("al")}>
          Type “al”
        </Button>
      </div>
    </div>
  );
}
