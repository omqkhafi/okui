import { TextBoldIcon, TextItalicIcon, TextUnderlineIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// Several can stay pressed. Left and Right move focus without pressing, and swap in RTL.
export default function ToggleFormattingExample() {
  return (
    <ToggleGroup multiple aria-label="تنسيق النص" defaultValue={["bold"]}>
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
