"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `toast.promise` shows a loading toast, then turns the same toast into the result. Each message
// is a string, the options of a toast, or a function of the result. A toast closed while it is
// loading stays closed.
export default function ToastPromiseExample() {
  const toast = useToaster();
  const attempts = React.useRef(0);

  function save() {
    const succeeds = ++attempts.current % 2 === 1;
    return new Promise<void>((resolve, reject) =>
      setTimeout(() => (succeeds ? resolve() : reject(new Error("Network error"))), 1500),
    );
  }

  function saveChanges() {
    toast.promise(save, {
      loading: "Saving changes…",
      success: "Changes saved",
      error: {
        title: "Couldn't save changes",
        description: "Check your connection and try again.",
        action: { label: "Retry", onAction: saveChanges },
      },
    });
  }

  return (
    <>
      <Button variant="secondary" onClick={saveChanges}>
        Save changes
      </Button>
      <Toaster toaster={toast} />
    </>
  );
}
