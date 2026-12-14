"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { HoldButton } from "@/components/okui/hold-button";
import { Icon } from "@/components/okui/icon";
import { TrashIcon } from "@/lib/okui/icons/trash";

const KEYS = ["مفتاح تطبيق الجوال", "مفتاح الموقع", "مفتاح الاختبار"];

// An icon-only Hold Button needs a name. In a list, each one names its row.
export default function HoldButtonIconArExample() {
  const [keys, setKeys] = useState(KEYS);
  const list = useRef<HTMLUListElement>(null);

  // The pressed row goes, so the focus moves to the row that took its place.
  const revoke = (at: number) => {
    setKeys((now) => now.filter((_, n) => n !== at));
    requestAnimationFrame(() => {
      const buttons = list.current?.querySelectorAll("button");
      (buttons?.[at] ?? buttons?.[at - 1])?.focus();
    });
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-end gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <ul
        ref={list}
        aria-label="مفاتيح API"
        className="flex min-h-36 w-full flex-col gap-2 text-sm"
      >
        {keys.map((key, n) => (
          <li
            key={key}
            className="flex items-center justify-between gap-3 rounded-(--ok-radius-control) bg-muted/50 py-1.5 ps-3 pe-1.5"
          >
            <span>{key}</span>
            <HoldButton
              variant="destructive"
              size="icon-sm"
              holdDuration={800}
              aria-label={`إلغاء ${key}`}
              onHold={() => revoke(n)}
            >
              <Icon icon={TrashIcon} />
            </HoldButton>
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {keys.length < KEYS.length ? `المفاتيح المتبقية: ${keys.length}` : ""}
      </p>
      <Button variant="ghost" disabled={keys.length === KEYS.length} onClick={() => setKeys(KEYS)}>
        ابدأ من جديد
      </Button>
    </div>
  );
}
