"use client";

import { ConfirmMorph } from "@/components/okui/confirm-morph";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Confirm fills while it is held and the action runs when it is full. Letting go early drains it.
// With the keyboard, hold Space or Enter. A screen reader's activation confirms at once.
export default function ConfirmMorphHoldExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmMorph
        variant="destructive"
        holdToConfirm
        label="حذف الملفات"
        prompt="حذف ٣ ملفات؟"
        confirmLabel="حذف"
        onConfirm={() => wait(800)}
      />
      <ConfirmMorph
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
