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
          toast.warning("Delete 3 files?", {
            description: "They will be removed for everyone on your team.",
            duration: 10000,
            data: { destructive: true },
            action: { label: "Delete", onAction: () => toast.success("3 files deleted") },
            cancel: { label: "Keep" },
          })
        }
      >
        Delete files
      </Button>
      <Toaster toaster={toast} />
    </>
  );
}
