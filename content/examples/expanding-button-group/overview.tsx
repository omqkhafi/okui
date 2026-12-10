"use client";

import {
  Archive02Icon,
  ArrowTurnBackwardIcon,
  ArrowTurnForwardIcon,
  Clock01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Icons in a row, one label open. Point at a button or reach it with the arrow keys and it opens
// while the others close; the group goes back to `defaultExpanded` when you leave. An action with a
// `doneLabel` confirms in place. The arrows turn over in RTL on their own.
export default function ExpandingButtonGroupOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingButtonGroup
      aria-label="Message actions"
      defaultExpanded="reply"
      onAction={(id) => outcome(id, "Action")} // @outcome
      items={[
        { id: "reply", label: "Reply", icon: <Icon icon={ArrowTurnBackwardIcon} /> },
        { id: "forward", label: "Forward", icon: <Icon icon={ArrowTurnForwardIcon} /> },
        {
          id: "archive",
          label: "Archive",
          doneLabel: "Archived",
          icon: <Icon icon={Archive02Icon} />,
        },
        {
          id: "snooze",
          label: "Snooze",
          doneLabel: "Snoozed",
          icon: <Icon icon={Clock01Icon} />,
        },
        {
          id: "delete",
          label: "Delete",
          doneLabel: "Deleted",
          tone: "danger",
          icon: <Icon icon={Delete02Icon} />,
        },
      ]}
    />
  );
}
