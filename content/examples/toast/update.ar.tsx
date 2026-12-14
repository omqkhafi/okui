"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// Keep the id a toast returns, or give it your own, to update or close that toast. `update` says
// whether the toast was still there, so a progress loop can stop when someone closes it.
export default function ToastUpdateExample() {
  const toast = useToaster();
  const timer = React.useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  React.useEffect(() => () => clearInterval(timer.current), []);

  function upload() {
    clearInterval(timer.current);
    const id = toast.loading("جارٍ رفع التقرير… 0%", { id: "upload" });
    let progress = 0;
    timer.current = setInterval(() => {
      progress += 20;
      const done = progress >= 100;
      const open = toast.update(
        id,
        done
          ? { title: "تم رفع التقرير", type: "success" }
          : { title: `جارٍ رفع التقرير… ${progress}%` },
      );
      if (done || !open) clearInterval(timer.current);
    }, 700);
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={upload}>
          رفع التقرير
        </Button>
        <Button variant="secondary" onClick={() => toast.dismiss("upload")}>
          إلغاء الرفع
        </Button>
        <Button variant="secondary" onClick={() => toast.dismiss()}>
          إغلاق الكل
        </Button>
      </div>
      <Toaster toaster={toast} />
    </>
  );
}
