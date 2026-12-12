"use client";

import { Archive02Icon, Clock01Icon, Delete02Icon, Pin02Icon } from "@hugeicons/core-free-icons";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";

// In a column the arrow keys are Up and Down, and each label opens toward the end of the line, in
// the direction the text runs.
export default function ExpandingButtonGroupVerticalExample() {
  return (
    <ExpandingButtonGroup
      aria-label="إجراءات الملاحظة"
      orientation="vertical"
      defaultExpanded="pin"
      items={[
        { id: "pin", label: "تثبيت", doneLabel: "تم التثبيت", icon: <Icon icon={Pin02Icon} /> },
        { id: "archive", label: "أرشفة", icon: <Icon icon={Archive02Icon} /> },
        { id: "remind", label: "ذكّرني", icon: <Icon icon={Clock01Icon} /> },
        { id: "delete", label: "حذف", tone: "danger", icon: <Icon icon={Delete02Icon} /> },
      ]}
    />
  );
}
