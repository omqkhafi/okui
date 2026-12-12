"use client";

import { Delete02Icon, Edit02Icon, Link01Icon, Share08Icon } from "@hugeicons/core-free-icons";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A link is drawn as a button and joins the arrow keys. A disabled action stays focusable, so it
// still opens its label, and does nothing when pressed. A `danger` action carries
// `data-agent-confirm`, so an agent asks a person before it runs.
export default function ExpandingButtonGroupStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingButtonGroup
      aria-label="إجراءات المستند"
      onAction={(id) => outcome(id, "إجراء")} // @outcome
      items={[
        { id: "edit", label: "تعديل", icon: <Icon icon={Edit02Icon} /> },
        {
          id: "docs",
          label: "فتح التوثيق",
          href: "#states",
          icon: <Icon icon={Link01Icon} />,
        },
        { id: "share", label: "مشاركة", disabled: true, icon: <Icon icon={Share08Icon} /> },
        { id: "delete", label: "حذف", tone: "danger", icon: <Icon icon={Delete02Icon} /> },
      ]}
    />
  );
}
