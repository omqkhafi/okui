"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// F6 moves focus to the newest toast and back; `shortcut` picks another key, and `null` turns it
// off. The region advertises it with `aria-keyshortcuts`. Escape closes the toast that has focus.
export default function ToastShortcutExample() {
  const toast = useToaster({ duration: 10000 });

  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast("Message sent", {
            action: { label: "Undo", onAction: () => toast.info("Message unsent") },
          })
        }
      >
        Send message
      </Button>
      <Toaster toaster={toast} shortcut="alt+t" aria-label="Alerts" />
    </>
  );
}
