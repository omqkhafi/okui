"use client";

import { Archive02Icon, Clock01Icon, Delete02Icon, Pin02Icon } from "@hugeicons/core-free-icons";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";

// In a column the arrow keys are Up and Down, and each label opens toward the end of the line, in
// the direction the text runs.
export default function ExpandingButtonGroupVerticalExample() {
  return (
    <ExpandingButtonGroup
      aria-label="Note actions"
      orientation="vertical"
      defaultExpanded="pin"
      items={[
        { id: "pin", label: "Pin", doneLabel: "Pinned", icon: <Icon icon={Pin02Icon} /> },
        { id: "archive", label: "Archive", icon: <Icon icon={Archive02Icon} /> },
        { id: "remind", label: "Remind me", icon: <Icon icon={Clock01Icon} /> },
        { id: "delete", label: "Delete", tone: "danger", icon: <Icon icon={Delete02Icon} /> },
      ]}
    />
  );
}
