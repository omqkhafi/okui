import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";
import { useOutcome } from "@/docs/outcome"; // @outcome

// One tab stop. Left and Right move focus without pressing, and swap in RTL.
export default function ToggleGroupOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ToggleGroup
      onValueChange={outcome} // @outcome
      multiple
      aria-label="تنسيق النص"
      defaultValue={["bold"]}
    >
      <ToggleGroupItem value="bold" aria-label="غامق">
        <Icon icon={TextBoldIcon} />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="مائل">
        <Icon icon={TextItalicIcon} />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="تحته خط">
        <Icon icon={TextUnderlineIcon} />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
