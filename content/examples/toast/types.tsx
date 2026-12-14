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
        <Button variant="secondary" onClick={() => toast("Event created")}>
          Default
        </Button>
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
        <Button
          variant="secondary"
          onClick={() =>
            toast.promise(upload, {
              loading: "Uploading photos…",
              success: "Photos uploaded",
              error: "Upload failed",
            })
          }
        >
          Loading
        </Button>
      </div>
      <Toaster toaster={toast} />
    </>
  );
}
