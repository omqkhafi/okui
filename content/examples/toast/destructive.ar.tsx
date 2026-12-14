"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// An action that destroys something is marked in `data`. It gets the destructive Button look and
// `data-agent-confirm`, so an agent leaves it to a person.
export default function ToastDestructiveExample() {
  const toast = useToaster();

  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast.warning("حذف ٣ ملفات؟", {
            description: "ستُزال لدى كل من في فريقك.",
            duration: 10000,
            data: { destructive: true },
            action: { label: "حذف", onAction: () => toast.success("حُذفت ٣ ملفات") },
            cancel: { label: "إبقاء" },
          })
        }
      >
        حذف الملفات
      </Button>
      <Toaster toaster={toast} />
    </>
  );
}
