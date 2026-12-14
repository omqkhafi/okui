"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { Toaster, useToaster } from "@/components/okui/toast";

const notifications = [
  { title: "Event created", description: "Friday, June 12 at 10:00 AM" },
  { title: "Message sent" },
  { title: "Hollis Grant joined", description: "They can now edit the launch plan." },
  { title: "Changes saved" },
  { title: "Invoice sent", description: "Hollis Grant · $240.00" },
  { title: "Photos uploaded" },
];

// Older toasts sit behind the newest as thin edges. The stack opens while the pointer or focus is in
// it, or always with `expanded`. `maxVisible` is how many show at once; the rest wait, and their
// timers start when they show.
export default function ToastStackingExample() {
  const toast = useToaster();
  const [expanded, setExpanded] = React.useState(false);
  const count = React.useRef(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <Label>
        <Switch checked={expanded} onCheckedChange={setExpanded} />
        Always expanded
      </Label>
      <Button
        variant="secondary"
        onClick={() => toast(notifications[count.current++ % notifications.length]!)}
      >
        Add toast
      </Button>
      <Toaster toaster={toast} maxVisible={4} expanded={expanded} />
    </div>
  );
}
