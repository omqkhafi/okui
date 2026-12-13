"use client";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { ArchiveIcon } from "@/lib/okui/icons/archive";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { CornerUpRightIcon } from "@/lib/okui/icons/corner-up-right";
import { ReplyIcon } from "@/lib/okui/icons/reply";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Icons in a row, one label open. Point at a button or reach it with the arrow keys and it opens
// while the others close; the group goes back to `defaultExpanded` when you leave. An action with a
// `doneLabel` confirms in place. The arrows turn over in RTL on their own.
export default function ExpandingButtonGroupOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingButtonGroup
      aria-label="إجراءات الرسالة"
      defaultExpanded="reply"
      onAction={(id) => outcome(id, "إجراء")} // @outcome
      items={[
        { id: "reply", label: "رد", icon: <Icon icon={ReplyIcon} /> },
        { id: "forward", label: "إعادة توجيه", icon: <Icon icon={CornerUpRightIcon} /> },
        {
          id: "archive",
          label: "أرشفة",
          doneLabel: "تمت الأرشفة",
          icon: <Icon icon={ArchiveIcon} />,
        },
        {
          id: "snooze",
          label: "تأجيل",
          doneLabel: "تم التأجيل",
          icon: <Icon icon={ClockIcon} />,
        },
        {
          id: "delete",
          label: "حذف",
          doneLabel: "تم الحذف",
          tone: "danger",
          icon: <Icon icon={TrashIcon} />,
        },
      ]}
    />
  );
}
