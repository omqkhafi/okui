"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { MorphSelect } from "@/components/okui/morph-select";

const sizes = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large" },
];

// `value` and `open` are both held here, so the buttons can choose and open it from outside.
export default function MorphSelectControlledExample() {
  const [size, setSize] = useState<string | null>("m");
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <MorphSelect
        label="Size"
        items={sizes}
        value={size}
        onValueChange={setSize}
        open={open}
        onOpenChange={setOpen}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setSize("l")}>
          Choose Large
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
          Open
        </Button>
        <span className="text-sm text-muted-foreground">
          {size} · {open ? "open" : "closed"}
        </span>
      </div>
    </div>
  );
}
