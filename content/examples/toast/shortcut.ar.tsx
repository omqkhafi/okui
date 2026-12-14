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
          toast("أُرسلت الرسالة", {
            action: { label: "تراجع", onAction: () => toast.info("سُحبت الرسالة") },
          })
        }
      >
        إرسال الرسالة
      </Button>
      <Toaster toaster={toast} shortcut="alt+t" aria-label="التنبيهات" />
    </>
  );
}
