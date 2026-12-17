"use client";

import { Button } from "@/components/okui/button";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  useToaster,
} from "@/components/okui/toast";

// Anything else a toast needs goes in `data`, and the region's children function reads it. The
// parts are the same ones `Toaster` uses, so only the layout is yours.
export default function ToastCustomExample() {
  const toast = useToaster();

  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            title: "هلال الغانم",
            description: "هل يمكنك مراجعة المسودة؟",
            data: { initials: "هـ" },
            action: { label: "ردّ", onAction: () => toast.success("جارٍ الرد على هلال الغانم") },
          })
        }
      >
        رسالة جديدة
      </Button>
      <ToastRegion toaster={toast} position="top-end" aria-label="الرسائل">
        {(item) => (
          <Toast>
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--ok-fill-2) text-sm font-medium"
            >
              {(item.data as { initials: string }).initials}
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <ToastTitle />
              <ToastDescription />
            </div>
            <ToastAction />
            <ToastClose />
          </Toast>
        )}
      </ToastRegion>
    </>
  );
}
