"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `duration` is in milliseconds, on the toast or, with `useToaster({ duration })`, on the toaster.
// `Infinity` keeps a toast until it is closed. Timers pause while the pointer or focus is in the
// stack, and while the page is hidden or its window is inactive.
export default function ToastDurationExample() {
  const toast = useToaster();

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => toast("نُسخ الرابط", { duration: 1000 })}>
          ثانية واحدة
        </Button>
        <Button variant="secondary" onClick={() => toast("حُفظت التغييرات")}>
          ٥ ثوانٍ
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.warning("تنتهي جلستك بعد ٥ دقائق", {
              duration: Infinity,
              dismissible: false,
              cancel: { label: "فهمت" },
            })
          }
        >
          حتى يُغلق
        </Button>
      </div>
      <Toaster toaster={toast} />
    </>
  );
}
