"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

// open and onOpenChange control it. details.reason says why it changed, and details.cancel() stops it.
export default function CollapsibleControlledExample() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("");

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center gap-3">
        <Button size="sm" variant="secondary" onClick={() => setOpen((value) => !value)}>
          {open ? "أغلق من الخارج" : "افتح من الخارج"}
        </Button>
        <span className="text-xs text-muted-foreground">آخر تغيير: {reason || "-"}</span>
      </div>
      <Collapsible
        variant="outline"
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next);
          setReason(details.reason);
        }}
      >
        <CollapsibleTrigger>رموز الاسترداد</CollapsibleTrigger>
        <CollapsiblePanel>
          <ul className="flex flex-col gap-1 font-mono text-xs">
            <li>7KQ2-M9XD</li>
            <li>P4TR-8HZC</li>
            <li>W3NB-6JUE</li>
          </ul>
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}
