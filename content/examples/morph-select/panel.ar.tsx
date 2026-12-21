"use client";

import { Card, CardContent } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Select } from "@/components/okui/select";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { UserIcon } from "@/lib/okui/icons/user";

const status = [
  { value: "todo", label: "للتنفيذ", icon: <Icon icon={ClockIcon} /> },
  { value: "progress", label: "قيد التنفيذ", icon: <Icon icon={ClockIcon} /> },
  { value: "done", label: "مكتملة", icon: <Icon icon={ClockIcon} /> },
];
const people = [
  { value: "emma", label: "إيمان العتيبي", icon: <Icon icon={UserIcon} /> },
  { value: "marcus", label: "خالد المطيري", icon: <Icon icon={UserIcon} /> },
];
const priority = [
  { value: "high", label: "عالية" },
  { value: "medium", label: "متوسطة" },
  { value: "low", label: "منخفضة" },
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
        <Row name="الحالة">
          <Select
            morph
            label="الحالة"
            hideLabel
            fit
            align="end"
            size="sm"
            variant="soft"
            items={status}
            defaultValue="progress"
          />
        </Row>
        <Row name="المسؤول">
          <Select
            morph
            label="المسؤول"
            hideLabel
            fit
            align="end"
            size="sm"
            variant="soft"
            items={people}
            defaultValue="marcus"
          />
        </Row>
        <Row name="الأولوية">
          <Select
            morph
            label="الأولوية"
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
