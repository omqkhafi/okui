"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// An action with an `href` is a link, with the behavior of one, including a new tab.
export default function ToastLinkExample() {
  const toast = useToaster();

  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast("أُرسلت الفاتورة", {
            description: "هلال الغانم · ٢٤٠٫٠٠ ر.س",
            action: { label: "عرض", href: "#" },
          })
        }
      >
        إرسال الفاتورة
      </Button>
      <Toaster toaster={toast} />
    </>
  );
}
