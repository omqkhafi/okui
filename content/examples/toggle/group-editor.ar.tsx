import {
  Link01Icon,
  TextBoldIcon,
  TextItalicIcon,
  TextStrikethroughIcon,
} from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Separator } from "@/components/okui/separator";
import { Toggle, ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A group and a lone toggle side by side. Each group is its own tab stop.
// For one tab stop and the arrow keys across all of it, use a Toolbar (see /docs/components/toolbar).
export default function ToggleGroupEditorExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex items-center gap-2" role="toolbar" aria-label="المحرر">
      <ToggleGroup
        onValueChange={(value) => outcome(value, "تنسيق النص")} // @outcome
        multiple
        spacing={0}
        variant="outline"
        aria-label="تنسيق النص"
      >
        <ToggleGroupItem value="bold" aria-label="غامق">
          <Icon icon={TextBoldIcon} />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="مائل">
          <Icon icon={TextItalicIcon} />
        </ToggleGroupItem>
        <ToggleGroupItem value="strike" aria-label="يتوسطه خط">
          <Icon icon={TextStrikethroughIcon} />
        </ToggleGroupItem>
      </ToggleGroup>
      <Separator orientation="vertical" className="h-6" />
      <Toggle
        onPressedChange={(value) => outcome(value, "رابط")} // @outcome
        variant="outline"
        aria-label="رابط"
      >
        <Icon icon={Link01Icon} />
      </Toggle>
    </div>
  );
}
