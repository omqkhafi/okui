import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { useOutcome } from "@/docs/outcome"; // @outcome

// spacing={0} makes one bar: only the outer corners are round, in either direction of the page.
export default function ToggleGroupJoinedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup
        onValueChange={(value) => outcome(value, "المدى")} // @outcome
        aria-label="المدى"
        variant="outline"
        spacing={0}
        defaultValue={["week"]}
      >
        <ToggleGroupItem value="day">يوم</ToggleGroupItem>
        <ToggleGroupItem value="week">أسبوع</ToggleGroupItem>
        <ToggleGroupItem value="month">شهر</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        onValueChange={(value) => outcome(value, "التنسيق")} // @outcome
        aria-label="التنسيق"
        multiple
        spacing={0}
        defaultValue={["bold"]}
      >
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
