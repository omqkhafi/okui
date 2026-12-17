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
        <Button variant="secondary" onClick={() => toast.success("Changes saved")}>
          Success
        </Button>
        <Button variant="secondary" onClick={() => toast.info("A new version is available")}>
          Info
        </Button>
        <Button variant="secondary" onClick={() => toast.warning("Storage is almost full")}>
          Warning
        </Button>
        <Button variant="secondary" onClick={() => toast.error("Couldn't save changes")}>
          Error
        </Button>
      </div>
      <Toaster toaster={toast} variant="tinted" />
    </>
  );
}
