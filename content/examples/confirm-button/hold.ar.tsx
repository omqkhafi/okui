"use client";

import { ConfirmButton } from "@/components/okui/confirm-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Confirm fills while it is held and the action runs when it is full. Letting go early drains it.
// With the keyboard, hold Space or Enter. A screen reader's activation confirms at once.
export default function ConfirmButtonHoldExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmButton
        variant="destructive"
        holdToConfirm
        label="حذف الملفات"
        prompt="حذف ٣ ملفات؟"
        confirmLabel="حذف"
        onConfirm={() => wait(800)}
      />
      <ConfirmButton
        variant="destructive"
        holdToConfirm={2000}
        label="إغلاق الحساب"
        prompt="إغلاق حسابك؟"
        confirmLabel="حذف"
        onConfirm={() => wait(800)}
      />
    </div>
  );
}
