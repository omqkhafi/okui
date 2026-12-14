"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `action` is the button that does something, like Undo, and `cancel` is the one that only closes.
// `onDismiss` says why the toast is closing, and `details.cancel()` would keep it.
export default function ToastActionExample() {
  const toast = useToaster();
  const [reason, setReason] = React.useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          toast("Message archived", {
            action: { label: "Undo", onAction: () => toast.success("Message restored") },
            cancel: { label: "Dismiss" },
            onDismiss: ({ reason }) => setReason(reason),
          })
        }
      >
        Archive message
      </Button>
      <p className="text-sm text-muted-foreground">
        {reason ? `Closed by: ${reason}` : "The reason it closes shows here."}
      </p>
      <Toaster toaster={toast} />
    </div>
  );
}
