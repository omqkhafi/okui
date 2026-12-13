"use client";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { EditIcon } from "@/lib/okui/icons/edit";
import { LinkIcon } from "@/lib/okui/icons/link";
import { ShareIcon } from "@/lib/okui/icons/share";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A link is drawn as a button and joins the arrow keys. A disabled action stays focusable, so it
// still opens its label, and does nothing when pressed. A `danger` action carries
// `data-agent-confirm`, so an agent asks a person before it runs.
export default function ExpandingButtonGroupStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingButtonGroup
      aria-label="Document actions"
      onAction={(id) => outcome(id, "Action")} // @outcome
      items={[
        { id: "edit", label: "Edit", icon: <Icon icon={EditIcon} /> },
        {
          id: "docs",
          label: "Open docs",
          href: "#states",
          icon: <Icon icon={LinkIcon} />,
        },
        { id: "share", label: "Share", disabled: true, icon: <Icon icon={ShareIcon} /> },
        { id: "delete", label: "Delete", tone: "danger", icon: <Icon icon={TrashIcon} /> },
      ]}
    />
  );
}
