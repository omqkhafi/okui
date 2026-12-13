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
      aria-label="Note actions"
      orientation="vertical"
      defaultExpanded="pin"
      items={[
        { id: "pin", label: "Pin", doneLabel: "Pinned", icon: <Icon icon={PinIcon} /> },
        { id: "archive", label: "Archive", icon: <Icon icon={ArchiveIcon} /> },
        { id: "remind", label: "Remind me", icon: <Icon icon={ClockIcon} /> },
        { id: "delete", label: "Delete", tone: "danger", icon: <Icon icon={TrashIcon} /> },
      ]}
    />
  );
}
