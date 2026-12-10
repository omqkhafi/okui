"use client";

import { Notification01Icon, Rocket01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Toaster, useToaster } from "@/components/okui/toast";

// `icons` replaces the icon of a type, `default` included, which has none of its own. The icon is
// decoration: it is hidden from a screen reader, and takes the color of the type.
export default function ToastIconsExample() {
  const toast = useToaster();

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => toast("تعليق جديد", { description: "ردّ هلال الغانم على نقاشك." })}
        >
          افتراضي
        </Button>
        <Button variant="outline" onClick={() => toast.success("الإصدار ٢٫٤ متاح الآن")}>
          نجاح
        </Button>
      </div>
      <Toaster
        toaster={toast}
        icons={{
          default: <Icon icon={Notification01Icon} className="size-5" />,
          success: <Icon icon={Rocket01Icon} className="size-5" />,
        }}
      />
    </>
  );
}
