"use client";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { ArchiveIcon } from "@/lib/okui/icons/archive";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { PinIcon } from "@/lib/okui/icons/pin";
import { TrashIcon } from "@/lib/okui/icons/trash";

// In a column the arrow keys are Up and Down, and each label opens toward the end of the line, in
// the direction the text runs.
export default function ExpandingButtonGroupVerticalExample() {
  return (
    <ExpandingButtonGroup
      aria-label="إجراءات الملاحظة"
      orientation="vertical"
      defaultExpanded="pin"
      items={[
        { id: "pin", label: "تثبيت", doneLabel: "تم التثبيت", icon: <Icon icon={PinIcon} /> },
        { id: "archive", label: "أرشفة", icon: <Icon icon={ArchiveIcon} /> },
        { id: "remind", label: "ذكّرني", icon: <Icon icon={ClockIcon} /> },
        { id: "delete", label: "حذف", tone: "danger", icon: <Icon icon={TrashIcon} /> },
      ]}
    />
  );
}
