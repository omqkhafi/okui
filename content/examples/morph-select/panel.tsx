"use client";

import { Card, CardContent } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { MorphSelect } from "@/components/okui/morph-select";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { UserIcon } from "@/lib/okui/icons/user";

const status = [
  { value: "todo", label: "Todo", icon: <Icon icon={ClockIcon} /> },
  { value: "progress", label: "In progress", icon: <Icon icon={ClockIcon} /> },
  { value: "done", label: "Done", icon: <Icon icon={ClockIcon} /> },
];
const people = [
  { value: "emma", label: "Emma Collins", icon: <Icon icon={UserIcon} /> },
  { value: "marcus", label: "Marcus Johnson", icon: <Icon icon={UserIcon} /> },
];
const priority = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const Row = ({ name, children }: { name: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 border-t border-border py-2 first:border-t-0">
    <span className="text-sm">{name}</span>
    {children}
  </div>
);

// A property panel: each value is a pill that opens into its list, and the ones at the end of the
// row grow toward the start.
export default function MorphSelectPanelExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardContent className="py-0">
        <Row name="Status">
          <MorphSelect
            label="Status"
            hideLabel
            fit
            align="end"
            size="sm"
            variant="soft"
            items={status}
            defaultValue="progress"
          />
        </Row>
        <Row name="Assignee">
          <MorphSelect
            label="Assignee"
            hideLabel
            fit
            align="end"
            size="sm"
            variant="soft"
            items={people}
            defaultValue="marcus"
          />
        </Row>
        <Row name="Priority">
          <MorphSelect
            label="Priority"
            hideLabel
            fit
            align="end"
            size="sm"
            variant="soft"
            items={priority}
            defaultValue="high"
          />
        </Row>
      </CardContent>
    </Card>
  );
}
