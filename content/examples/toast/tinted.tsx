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
        <Button variant="outline" onClick={() => toast.success("Changes saved")}>
          Success
        </Button>
        <Button variant="outline" onClick={() => toast.info("A new version is available")}>
          Info
        </Button>
        <Button variant="outline" onClick={() => toast.warning("Storage is almost full")}>
          Warning
        </Button>
        <Button variant="outline" onClick={() => toast.error("Couldn't save changes")}>
          Error
        </Button>
      </div>
      <Toaster toaster={toast} variant="tinted" />
    </>
  );
}
