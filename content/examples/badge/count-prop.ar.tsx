"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";

// `count` is a number to show: past `max` it reads `99+`, and at zero the badge is not rendered
// unless `showZero` is set. `numerals` writes the digits. With `animated`, a change rolls in and is
// announced politely.
export default function BadgeCountPropExample() {
  const [count, setCount] = useState(8);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge count={count} animated variant="destructive" size="lg" />
        <Badge count={count} max={9} variant="secondary" />
        <Badge count={count} numerals="arabic" variant="info" appearance="soft" />
        <Badge count={0} showZero variant="secondary">
          0
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setCount((value) => value + 1)}>
          أضف واحدًا
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setCount((value) => value + 50)}>
          أضف 50
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setCount(0)}>
          صفّر
        </Button>
      </div>
    </div>
  );
}
