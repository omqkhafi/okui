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
        onValueChange={(value) => outcome(value, "Range")} // @outcome
        aria-label="Range"
        variant="outline"
        spacing={0}
        defaultValue={["week"]}
      >
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        onValueChange={(value) => outcome(value, "Formatting")} // @outcome
        aria-label="Formatting"
        multiple
        spacing={0}
        defaultValue={["bold"]}
      >
        <ToggleGroupItem value="bold" aria-label="Bold">
          <Icon icon={TextBoldIcon} />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <Icon icon={TextItalicIcon} />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
