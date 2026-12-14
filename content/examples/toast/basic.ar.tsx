"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `useToaster` makes a toaster for this component and closes its toasts when it unmounts. The
// Toaster shows them; call the toaster like a function to add one.
export default function ToastBasicExample() {
  const toast = useToaster();

  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast("تم إنشاء الحدث", {
            description: "الجمعة ١٢ يونيو الساعة ١٠:٠٠ صباحًا",
            action: { label: "تراجع", onAction: () => toast.info("أُزيل الحدث") },
          })
        }
      >
        إنشاء حدث
      </Button>
      <Toaster toaster={toast} />
    </>
  );
}
