"use client";

import { Button } from "@/components/okui/button";
import { Toaster, toast } from "@/components/okui/toast";

// The shared `toast` works from anywhere, not only from components: a fetch helper, a store, an
// event handler. Place one `Toaster` near the root of the app and it shows everything sent to it.
export default function ToastSharedExample() {
  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast.success("Changes saved", { description: "Your profile is up to date." })
        }
      >
        Save profile
      </Button>
      <Toaster />
    </>
  );
}
