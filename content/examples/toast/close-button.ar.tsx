"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `closeButton` adds a close button to every toast that can be dismissed. A toast made with
// `dismissible: false` has none, ignores swipes and Escape, and only a timer or code closes it.
export default function ToastCloseButtonExample() {
  const toast = useToaster();

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() =>
            toast("تم إنشاء الحدث", {
              description: "الجمعة ١٢ يونيو الساعة ١٠:٠٠ صباحًا",
              duration: 10000,
            })
          }
        >
          يمكن إغلاقه
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.warning("جارٍ الحفظ. لا تُغلق الصفحة.", { dismissible: false, duration: 6000 })
          }
        >
          لا يمكن إغلاقه
        </Button>
      </div>
      <Toaster toaster={toast} closeButton />
    </>
  );
}
