"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Float } from "@/components/okui/float";

// anchor="viewport" is the default: the float is fixed to the screen, not to this frame.
export default function FloatViewportExample() {
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = () => {
    clearTimeout(timer.current);
    setShown(true);
    timer.current = setTimeout(() => setShown(false), 2200);
  };

  return (
    <>
      <Button variant="secondary" onClick={show}>
        Show a message on the screen
      </Button>
      <Float position="top-center" visible={shown} role="status">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Saved to your screen, not to this frame
        </span>
      </Float>
    </>
  );
}
