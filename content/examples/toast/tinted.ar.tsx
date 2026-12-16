"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `variant="tinted"` lays the wash step of the status recipe over the surface, as an Alert does. The
// text keeps its own color, and the type is told by the icon.
export default function ToastTintedExample() {
  const toast = useToaster();

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => toast.success("حُفظت التغييرات")}>
          نجاح
        </Button>
        <Button variant="secondary" onClick={() => toast.info("يتوفر إصدار جديد")}>
          معلومة
        </Button>
        <Button variant="secondary" onClick={() => toast.warning("المساحة على وشك الامتلاء")}>
          تحذير
        </Button>
        <Button variant="secondary" onClick={() => toast.error("تعذّر حفظ التغييرات")}>
          خطأ
        </Button>
      </div>
      <Toaster toaster={toast} variant="tinted" />
    </>
  );
}
