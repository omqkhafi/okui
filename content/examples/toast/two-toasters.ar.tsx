"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `useToaster` (or `createToaster`) makes a queue of its own, so a second region has toasts that
// do not mix with the first: messages at the top, system notices at the bottom.
export default function ToastTwoToastersExample() {
  const messages = useToaster();
  const system = useToaster();

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => messages("هلال الغانم", { description: "هل يمكنك مراجعة المسودة؟" })}
        >
          رسالة جديدة
        </Button>
        <Button variant="secondary" onClick={() => system.info("يتوفر إصدار جديد")}>
          إشعار النظام
        </Button>
      </div>
      <Toaster toaster={messages} position="top-end" aria-label="الرسائل" />
      <Toaster toaster={system} position="bottom-start" aria-label="النظام" />
    </>
  );
}
