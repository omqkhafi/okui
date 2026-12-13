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
        aria-label="إجراءات الصف"
        defaultExpanded={null}
        onExpandedChange={setOpen}
        items={[
          { id: "edit", label: "تعديل", icon: <Icon icon={EditIcon} /> },
          { id: "copy", label: "نسخ", doneLabel: "تم النسخ", icon: <Icon icon={CopyIcon} /> },
          { id: "pin", label: "تثبيت", doneLabel: "تم التثبيت", icon: <Icon icon={PinIcon} /> },
        ]}
      />
      <p className="text-sm text-muted-foreground">المفتوح: {open ?? "لا شيء"}</p>
    </div>
  );
}
