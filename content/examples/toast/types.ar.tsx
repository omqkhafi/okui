"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

const upload = () => new Promise((resolve) => setTimeout(resolve, 2000));

// Each type has an icon and a color from the theme. An error is announced to a screen reader at
// once; the others wait for a pause. A loading toast stays until it is updated or closed.
export default function ToastTypesExample() {
  const toast = useToaster();

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => toast("تم إنشاء الحدث")}>
          افتراضي
        </Button>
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
        <Button
          variant="secondary"
          onClick={() =>
            toast.promise(upload, {
              loading: "جارٍ رفع الصور…",
              success: "تم رفع الصور",
              error: "فشل الرفع",
            })
          }
        >
          تحميل
        </Button>
      </div>
      <Toaster toaster={toast} />
    </>
  );
}
