"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// `open` with `onOpenChange` controls it. Every change has a reason: `trigger-hover`,
// `trigger-focus`, `focus-out`, `escape-key`, `outside-press`, `imperative`.
export default function PopoverHoverControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Popover
        trigger="hover"
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next);
          outcome(details.reason); // @outcome
        }}
      >
        <PopoverTrigger dir="ltr" href="#ines">
          @noura
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle className="text-sm">نورة العتيبي</PopoverTitle>
            <PopoverDescription>مصممة منتجات. تقود إعادة تصميم صفحة الدفع.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
      <Button variant="ghost" aria-pressed={open} onClick={() => setOpen((on) => !on)}>
        {open ? "أخفِ البطاقة" : "أظهر البطاقة"}
      </Button>
    </div>
  );
}
