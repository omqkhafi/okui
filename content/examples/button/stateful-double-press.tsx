"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulDoublePressExample() {
  const [count, setCount] = useState(0);

  async function save() {
    await wait(1500);
    setCount((n) => n + 1);
  }

  return (
    <div className="flex items-center gap-4">
      <Button onClick={save}>Save</Button>
      <span className="text-sm text-muted-foreground tabular-nums">Times saved: {count}</span>
    </div>
  );
}
