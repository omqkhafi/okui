"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Kbd } from "@/components/okui/kbd";

export default function KbdPressedExample() {
  const [pressed, setPressed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const run = () => {
    clearTimeout(timer.current);
    setPressed(true);
    timer.current = setTimeout(() => setPressed(false), 150);
  };

  return (
    <div className="flex flex-wrap items-center gap-6">
      <Button variant="secondary" onClick={run}>
        Save draft
        <Kbd keys="mod+s" pressed={pressed} variant="inherit" size="sm" decorative />
      </Button>
      <Kbd keys="mod+s" pressed />
      <span className="text-sm text-muted-foreground">A cap that is always down</span>
    </div>
  );
}
