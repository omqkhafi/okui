"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Float } from "@/components/okui/float";

// A status chip at the top. role="status" is a live region, so the text is announced when it shows.
export default function FloatStatusExample() {
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const save = () => {
    clearTimeout(timer.current);
    setSaving(true);
    timer.current = setTimeout(() => setSaving(false), 1800);
  };

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <Float anchor="container" position="top-center" visible={saving} role="status">
        <div className="flex items-center gap-2 rounded-(--ok-radius-full) border border-border bg-card px-3 py-1.5 text-sm shadow-md">
          <span className="size-2 animate-pulse rounded-full bg-primary" aria-hidden="true" />
          جارٍ حفظ التغييرات
        </div>
      </Float>
      <Button className="absolute bottom-4 start-4" variant="secondary" onClick={save}>
        حفظ
      </Button>
    </div>
  );
}
