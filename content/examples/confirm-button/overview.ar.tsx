"use client";

import { useState } from "react";

import { ConfirmButton } from "@/components/okui/confirm-button";
import { Icon } from "@/components/okui/icon";
import { Segmented } from "@/components/okui/segmented";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { TrashIcon } from "@/lib/okui/icons/trash";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type Mode = "click" | "hold" | "countdown";
type Outcome = "succeeds" | "fails";

// The button turns into its own question. Pick how it is answered, and whether the work succeeds.
export default function ConfirmButtonOverviewExample() {
  const [mode, setMode] = useState<Mode>("click");
  const [outcome, setOutcome] = useState<Outcome>("succeeds");

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="flex items-center gap-4">
        <span className="inline-flex items-center gap-2 font-medium">
          <Icon icon={FolderIcon} className="text-muted-foreground" />
          إعادة تصميم نورثويند
        </span>
        <ConfirmButton
          variant="destructive"
          label="حذف المشروع"
          icon={<Icon icon={TrashIcon} />}
          prompt="حذف المشروع؟"
          confirmLabel="حذف"
          pendingLabel="جارٍ الحذف…"
          doneLabel="تم الحذف"
          errorLabel="تعذّر الحذف"
          countdownLabel="الحذف خلال"
          holdToConfirm={mode === "hold"}
          countdown={mode === "countdown"}
          timeoutProgress
          onConfirm={async () => {
            await wait(1200);
            if (outcome === "fails") throw new Error("Network");
          }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Segmented
          aria-label="طريقة الإجابة"
          value={mode}
          onValueChange={(next) => next && setMode(next as Mode)}
          options={[
            { value: "click", label: "نقرة" },
            { value: "hold", label: "ضغط مطوّل" },
            { value: "countdown", label: "عدّ تنازلي" },
          ]}
        />
        <Segmented
          aria-label="نتيجة العمل"
          value={outcome}
          onValueChange={(next) => next && setOutcome(next as Outcome)}
          options={[
            { value: "succeeds", label: "ينجح" },
            { value: "fails", label: "يفشل" },
          ]}
        />
      </div>
    </div>
  );
}
