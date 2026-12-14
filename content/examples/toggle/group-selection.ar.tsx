"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { ScrollArea } from "@/components/okui/scroll-area";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { ImageIcon } from "@/lib/okui/icons/image";
import { LinkIcon } from "@/lib/okui/icons/link";
import { VideoIcon } from "@/lib/okui/icons/video";
import { useOutcome } from "@/docs/outcome"; // @outcome

const KINDS = [
  { value: "photos", label: "الصور", icon: ImageIcon },
  { value: "videos", label: "المقاطع", icon: VideoIcon },
  { value: "links", label: "الروابط", icon: LinkIcon },
];
const RANGES = [
  { value: "day", label: "يوم", days: 1 },
  { value: "week", label: "أسبوع", days: 7 },
  { value: "month", label: "شهر", days: 30 },
];
const FILES = [
  { name: "الغلاف.png", kind: "photos", age: 0 },
  { name: "ملف التصميم", kind: "links", age: 0 },
  { name: "جولة.mp4", kind: "videos", age: 3 },
  { name: "الفريق.jpg", kind: "photos", age: 5 },
  { name: "دليل الهوية", kind: "links", age: 12 },
  { name: "الإطلاق.mp4", kind: "videos", age: 21 },
];

// Several at once with `multiple`; one at a time without it, and `deselectable={false}` keeps one
// pressed. The legend of a FieldSet names the group inside it. `spacing={0}` joins a group.
export default function ToggleGroupSelectionExample() {
  const outcome = useOutcome(); // @outcome
  const [kinds, setKinds] = useState<string[]>(["photos", "links"]);
  const [range, setRange] = useState("week");
  const days = RANGES.find((r) => r.value === range)!.days;
  const files = FILES.filter((file) => kinds.includes(file.kind) && file.age < days);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>الملفات المشتركة</CardTitle>
        <CardDescription role="status">
          يظهر {files.length} من {FILES.length}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <FieldSet className="gap-3">
          <FieldLegend variant="label" className="mb-0">
            اعرض
          </FieldLegend>
          <ToggleGroup
            multiple
            size="sm"
            variant="soft"
            value={kinds}
            onValueChange={(value) => {
              setKinds(value);
              outcome(value); // @outcome
            }}
          >
            {KINDS.map((kind) => (
              <ToggleGroupItem key={kind.value} value={kind.value}>
                <Icon icon={kind.icon} />
                {kind.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <FieldDescription>يمكن تفعيل أي عدد.</FieldDescription>
        </FieldSet>
        <FieldSet className="gap-3">
          <FieldLegend variant="label" className="mb-0">
            المدة
          </FieldLegend>
          <ToggleGroup
            fullWidth
            spacing={0}
            variant="soft"
            deselectable={false}
            value={[range]}
            onValueChange={(value) => {
              setRange(value[0]!);
              outcome(value); // @outcome
            }}
          >
            {RANGES.map((r) => (
              <ToggleGroupItem key={r.value} value={r.value}>
                {r.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </FieldSet>
        <ScrollArea label="الملفات المشتركة" className="h-32">
          <ul className="flex flex-col gap-2 text-sm">
            {files.map((file) => (
              <li
                key={file.name}
                className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2 transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0"
              >
                <bdi>{file.name}</bdi>
              </li>
            ))}
            {files.length === 0 ? <li className="text-muted-foreground">لا شيء للعرض.</li> : null}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
