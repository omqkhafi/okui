"use client";

import { useState } from "react";
import { Copy01Icon, Edit02Icon, Pin02Icon } from "@hugeicons/core-free-icons";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";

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
          { id: "edit", label: "تعديل", icon: <Icon icon={Edit02Icon} /> },
          { id: "copy", label: "نسخ", doneLabel: "تم النسخ", icon: <Icon icon={Copy01Icon} /> },
          { id: "pin", label: "تثبيت", doneLabel: "تم التثبيت", icon: <Icon icon={Pin02Icon} /> },
        ]}
      />
      <p className="text-sm text-muted-foreground">المفتوح: {open ?? "لا شيء"}</p>
    </div>
  );
}
