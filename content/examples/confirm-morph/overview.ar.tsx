"use client";

import { Delete02Icon } from "@hugeicons/core-free-icons";

import { ConfirmMorph } from "@/components/okui/confirm-morph";
import { Icon } from "@/components/okui/icon";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The button turns into its own question, then works, then says it is done.
export default function ConfirmMorphOverviewExample() {
  return (
    <ConfirmMorph
      variant="destructive"
      label="حذف المشروع"
      icon={<Icon icon={Delete02Icon} />}
      prompt="حذف «نورثويند»؟"
      confirmLabel="حذف"
      pendingLabel="جارٍ الحذف…"
      doneLabel="تم الحذف"
      onConfirm={() => wait(1200)}
    />
  );
}
