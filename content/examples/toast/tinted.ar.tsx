"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `variant="tinted"` lays a little of the type's color over the surface. The text keeps its own
// color, so it is as readable as on the plain one.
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
