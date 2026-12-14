"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `closeButton` adds a close button to every toast that can be dismissed. A toast made with
// `dismissible: false` has none, ignores swipes and Escape, and only a timer or code closes it.
export default function ToastCloseButtonExample() {
  const toast = useToaster();

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() =>
            toast("Event created", { description: "Friday, June 12 at 10:00 AM", duration: 10000 })
          }
        >
          Can be closed
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.warning("Saving. Do not close the page.", { dismissible: false, duration: 6000 })
          }
        >
          Cannot be closed
        </Button>
      </div>
      <Toaster toaster={toast} closeButton />
    </>
  );
}
