"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

const restore = () => new Promise((resolve) => setTimeout(resolve, 1500));

// An action that returns a Promise keeps the toast open while it runs. The button shows a spinner
// and ignores presses until the Promise settles, then the toast closes. If it rejects, the toast
// stays so the action can be tried again.
export default function ToastAsyncActionExample() {
  const toast = useToaster({ duration: 8000 });

  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast("حُذف الملف", {
            description: "تقرير الربع الثالث.pdf",
            action: {
              label: "تراجع",
              onAction: async () => {
                await restore();
                toast.success("استُعيد ملف تقرير الربع الثالث");
              },
            },
          })
        }
      >
        حذف الملف
      </Button>
      <Toaster toaster={toast} />
    </>
  );
}
