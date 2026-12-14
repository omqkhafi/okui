"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { ArchiveIcon } from "@/lib/okui/icons/archive";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { CornerUpRightIcon } from "@/lib/okui/icons/corner-up-right";
import { ReplyIcon } from "@/lib/okui/icons/reply";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Point at a button or reach it with the arrow keys and it opens while the others close; the group
// goes back to `defaultExpanded` when you leave. An action with a `doneLabel` confirms in place.
export default function ExpandingButtonGroupOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Q3 budget review</CardTitle>
        <CardDescription>Sara Haddad, 10:24</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p>The numbers are in. Can you look before Thursday?</p>
        <ExpandingButtonGroup
          aria-label="Message actions"
          defaultExpanded="reply"
          onAction={(id) => outcome(id, "Action")} // @outcome
          items={[
            { id: "reply", label: "Reply", icon: <Icon icon={ReplyIcon} /> },
            { id: "forward", label: "Forward", icon: <Icon icon={CornerUpRightIcon} /> },
            {
              id: "archive",
              label: "Archive",
              doneLabel: "Archived",
              icon: <Icon icon={ArchiveIcon} />,
            },
            {
              id: "snooze",
              label: "Snooze",
              doneLabel: "Snoozed",
              icon: <Icon icon={ClockIcon} />,
            },
            {
              id: "delete",
              label: "Delete",
              doneLabel: "Deleted",
              tone: "danger",
              icon: <Icon icon={TrashIcon} />,
            },
          ]}
        />
      </CardContent>
    </Card>
  );
}
