"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Float } from "@/components/okui/float";

// A notice is not a button. visible shows and hides it, and onDismiss answers Escape inside it.
export default function FloatNoticeExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex items-center justify-between gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <Button size="sm" variant="secondary" disabled={open} onClick={() => setOpen(true)}>
          إظهار الإشعار
        </Button>
      </div>
      <Float
        anchor="container"
        position="bottom-center"
        visible={open}
        onDismiss={() => setOpen(false)}
        role="region"
        aria-label="ملفات تعريف الارتباط"
        className="w-[min(22rem,calc(100%-2rem))]"
      >
        <div className="flex items-center justify-between gap-3 rounded-(--ok-radius-surface) border border-border bg-card p-3 text-sm shadow-lg">
          <p>نستخدم ملفات تعريف الارتباط لنتذكر اختياراتك.</p>
          <Button size="sm" onClick={() => setOpen(false)}>
            موافق
          </Button>
        </div>
      </Float>
    </div>
  );
}
