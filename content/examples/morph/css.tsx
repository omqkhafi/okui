"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { useMorph } from "@/hooks/okui/use-morph";

// The same morph with no animation library: `ok-morph` is a surface that transitions its size, its
// corners and its fill on `--ok-dur-morph`, and `ok-morph-part` is the content, which arrives a beat
// late and leaves first. Both faces stay in the page, stacked; the one that is not shown is `inert`
// and carries `data-ending-style`. `useMorph` measures each, and the surface takes the size of
// the one that is shown, as the two variables `ok-morph` reads.
export default function MorphCssExample() {
  const [open, setOpen] = useState(false);
  const rest = useMorph();
  const asking = useMorph();
  const size = open ? asking : rest;
  return (
    <div
      className="ok-morph grid rounded-(--ok-radius-control) border border-border-strong"
      style={size.style}
    >
      <div
        ref={rest.measure}
        inert={open}
        data-ending-style={open ? "" : undefined}
        className="ok-morph-part col-start-1 row-start-1 inline-flex w-max items-center justify-self-start p-0.5"
      >
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          Archive
        </Button>
      </div>
      <div
        ref={asking.measure}
        inert={!open}
        data-ending-style={open ? undefined : ""}
        className="ok-morph-part col-start-1 row-start-1 inline-flex w-max items-center gap-1 justify-self-start p-0.5"
      >
        <span className="px-2 text-sm">Archive it?</span>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
          No
        </Button>
        <Button size="sm" onClick={() => setOpen(false)}>
          Yes
        </Button>
      </div>
    </div>
  );
}
