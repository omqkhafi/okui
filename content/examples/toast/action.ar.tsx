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
          toast("أُرشفت الرسالة", {
            action: { label: "تراجع", onAction: () => toast.success("استُعيدت الرسالة") },
            cancel: { label: "إخفاء" },
            onDismiss: ({ reason }) => setReason(reason),
          })
        }
      >
        أرشفة الرسالة
      </Button>
      <p className="text-sm text-muted-foreground">
        {reason ? `سبب الإغلاق: ${reason}` : "يظهر هنا سبب إغلاق الإشعار."}
      </p>
      <Toaster toaster={toast} />
    </div>
  );
}
