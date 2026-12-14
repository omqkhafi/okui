"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Meter } from "@/components/okui/meter";

// A meter has no callbacks and no busy state: it shows the value you pass. Pass a new one when the
// reading changes and the fill follows.
export default function MeterChangingExample() {
  const [value, setValue] = useState(40);
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Meter
        value={value}
        tone={({ percent }) => (percent >= 90 ? "destructive" : "default")}
        label="المساحة المستخدمة"
        showValue
      />
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setValue((current) => Math.max(0, current - 15))}
        >
          تحرير مساحة
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setValue((current) => Math.min(100, current + 15))}
        >
          إضافة ملفات
        </Button>
      </div>
    </div>
  );
}
