"use client";

import { useState } from "react";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { EditIcon } from "@/lib/okui/icons/edit";
import { PinIcon } from "@/lib/okui/icons/pin";

// `defaultExpanded` is the label open at rest: any action, or `null` for icons alone until one is
// pointed at. `onExpandedChange` says which one is open now.
export default function ExpandingButtonGroupRestingExample() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-start gap-3">
      <ExpandingButtonGroup
        aria-label="Row actions"
        defaultExpanded={null}
        onExpandedChange={setOpen}
        items={[
          { id: "edit", label: "Edit", icon: <Icon icon={EditIcon} /> },
          { id: "copy", label: "Copy", doneLabel: "Copied", icon: <Icon icon={CopyIcon} /> },
          { id: "pin", label: "Pin", doneLabel: "Pinned", icon: <Icon icon={PinIcon} /> },
        ]}
      />
      <p className="text-sm text-muted-foreground">Open: {open ?? "none"}</p>
    </div>
  );
}
