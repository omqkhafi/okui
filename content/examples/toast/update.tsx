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
    const id = toast.loading("Uploading report.pdf… 0%", { id: "upload" });
    let progress = 0;
    timer.current = setInterval(() => {
      progress += 20;
      const done = progress >= 100;
      const open = toast.update(
        id,
        done
          ? { title: "Report uploaded", type: "success" }
          : { title: `Uploading report.pdf… ${progress}%` },
      );
      if (done || !open) clearInterval(timer.current);
    }, 700);
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={upload}>
          Upload report
        </Button>
        <Button variant="secondary" onClick={() => toast.dismiss("upload")}>
          Cancel upload
        </Button>
        <Button variant="secondary" onClick={() => toast.dismiss()}>
          Dismiss all
        </Button>
      </div>
      <Toaster toaster={toast} />
    </>
  );
}
