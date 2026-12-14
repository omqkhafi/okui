"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `useToaster` makes a toaster for this component and closes its toasts when it unmounts. The
// Toaster shows them; call the toaster like a function to add one.
export default function ToastBasicExample() {
  const toast = useToaster();

  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast("Event created", {
            description: "Friday, June 12 at 10:00 AM",
            action: { label: "Undo", onAction: () => toast.info("Event removed") },
          })
        }
      >
        Create event
      </Button>
      <Toaster toaster={toast} />
    </>
  );
}
