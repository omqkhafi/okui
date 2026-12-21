"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { useMorph } from "@/hooks/okui/use-morph";

// The same morph with no animation library: `ok-morph` transitions size, corners and fill on
// `--ok-dur-morph`, while `ok-morph-part` delays incoming content by one beat and clears outgoing
// content first. Both faces stay stacked; the inactive one carries `inert` and `data-ending-style`.
export default function MorphCssExample() {
  const [open, setOpen] = useState(false);
  const rest = useMorph();
  const asking = useMorph();
  const size = open ? asking : rest;
  return (
    <div className="flex w-full max-w-md flex-wrap items-center justify-between gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <span className="text-sm font-medium text-foreground">فاتورة 1042</span>
      <div className="ok-morph grid rounded-(--ok-radius-control) bg-secondary" style={size.style}>
        <div
          ref={rest.measure}
          inert={open}
          data-ending-style={open ? "" : undefined}
          className="ok-morph-part col-start-1 row-start-1 inline-flex w-max items-center justify-self-start p-0.5"
        >
          <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
            أرشفة
          </Button>
        </div>
        <div
          ref={asking.measure}
          inert={!open}
          data-ending-style={open ? undefined : ""}
          className="ok-morph-part col-start-1 row-start-1 inline-flex w-max items-center gap-1 justify-self-start p-0.5"
        >
          <span className="px-2 text-sm">أرشفة الفاتورة؟</span>
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
            لا
          </Button>
          <Button size="sm" onClick={() => setOpen(false)}>
            نعم
          </Button>
        </div>
      </div>
    </div>
  );
}
