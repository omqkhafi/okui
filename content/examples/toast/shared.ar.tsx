"use client";

import { Button } from "@/components/okui/button";
import { Toaster, toast } from "@/components/okui/toast";

// The shared `toast` works from anywhere, not only from components: a fetch helper, a store, an
// event handler. Place one `Toaster` near the root of the app and it shows everything sent to it.
export default function ToastSharedExample() {
  return (
    <>
      <Button
        variant="secondary"
        onClick={() => toast.success("حُفظت التغييرات", { description: "ملفك الشخصي محدَّث." })}
      >
        حفظ الملف الشخصي
      </Button>
      <Toaster />
    </>
  );
}
