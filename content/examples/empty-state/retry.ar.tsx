"use client";

import { useState } from "react";

import { EmptyState, EmptyStateAction } from "@/components/okui/empty-state";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// الإجراء الذي يعيد `onClick` فيه وعدًا يعرض حالة الانتظار ثم النتيجة: تفشل المحاولة الأولى
// ويقول الزر ذلك، وتنجح الثانية فتحل القائمة محل الحالة.
export default function EmptyStateRetryExample() {
  const [attempts, setAttempts] = useState(0);

  if (attempts >= 2) {
    return (
      <div className="w-sm max-w-full rounded-(--ok-radius-surface) border border-border p-4 text-sm">
        تم تحميل ١٢ فاتورة.{" "}
        <button type="button" className="underline" onClick={() => setAttempts(0)}>
          ابدأ من جديد
        </button>
      </div>
    );
  }

  return (
    <EmptyState
      preset="error"
      size="sm"
      variant="outline"
      className="w-sm max-w-full"
      actions={
        <EmptyStateAction
          onClick={async () => {
            await wait(900);
            setAttempts((value) => value + 1);
            if (attempts === 0) throw new Error("Still offline");
          }}
        >
          حاول مرة أخرى
        </EmptyStateAction>
      }
    />
  );
}
