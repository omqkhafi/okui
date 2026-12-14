"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Float } from "@/components/okui/float";

// visible fades the float out and takes it out of the tab order, without unmounting it.
export default function FloatVisibleExample() {
  const [visible, setVisible] = useState(true);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="p-4">
        <Button variant="secondary" size="sm" onClick={() => setVisible((value) => !value)}>
          {visible ? "Hide" : "Show"}
        </Button>
      </div>
      <Float anchor="container" position="center" visible={visible}>
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Here I am
        </span>
      </Float>
    </div>
  );
}
