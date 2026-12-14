"use client";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

// `useToaster` (or `createToaster`) makes a queue of its own, so a second region has toasts that
// do not mix with the first: messages at the top, system notices at the bottom.
export default function ToastTwoToastersExample() {
  const messages = useToaster();
  const system = useToaster();

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => messages("Hollis Grant", { description: "Can you review the draft?" })}
        >
          New message
        </Button>
        <Button variant="secondary" onClick={() => system.info("A new version is available")}>
          System notice
        </Button>
      </div>
      <Toaster toaster={messages} position="top-end" aria-label="Messages" />
      <Toaster toaster={system} position="bottom-start" aria-label="System" />
    </>
  );
}
