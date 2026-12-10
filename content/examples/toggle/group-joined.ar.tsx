import { TextBoldIcon, TextItalicIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// spacing={0} makes one bar: only the outer corners are round, in either direction of the page.
export default function ToggleGroupJoinedExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup aria-label="المدى" variant="outline" spacing={0} defaultValue={["week"]}>
        <ToggleGroupItem value="day">يوم</ToggleGroupItem>
        <ToggleGroupItem value="week">أسبوع</ToggleGroupItem>
        <ToggleGroupItem value="month">شهر</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="التنسيق" multiple spacing={0} defaultValue={["bold"]}>
        <ToggleGroupItem value="bold" aria-label="غامق">
          <Icon icon={TextBoldIcon} />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="مائل">
          <Icon icon={TextItalicIcon} />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
