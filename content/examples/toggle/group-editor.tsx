import { Icon } from "@/components/okui/icon";
import { Separator } from "@/components/okui/separator";
import { Toggle, ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { LinkIcon } from "@/lib/okui/icons/link";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextStrikethroughIcon } from "@/lib/okui/icons/text-strikethrough";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A group and a lone toggle side by side. Each group is its own tab stop.
// For one tab stop and the arrow keys across all of it, use a Toolbar (see /docs/components/toolbar).
export default function ToggleGroupEditorExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex items-center gap-2" role="toolbar" aria-label="Editor">
      <ToggleGroup
        onValueChange={(value) => outcome(value, "Text formatting")} // @outcome
        multiple
        spacing={0}
        variant="outline"
        aria-label="Text formatting"
      >
        <ToggleGroupItem value="bold" aria-label="Bold">
          <Icon icon={TextBoldIcon} />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <Icon icon={TextItalicIcon} />
        </ToggleGroupItem>
        <ToggleGroupItem value="strike" aria-label="Strikethrough">
          <Icon icon={TextStrikethroughIcon} />
        </ToggleGroupItem>
      </ToggleGroup>
      <Separator orientation="vertical" className="h-6" />
      <Toggle
        onPressedChange={(value) => outcome(value, "Link")} // @outcome
        variant="outline"
        aria-label="Link"
      >
        <Icon icon={LinkIcon} />
      </Toggle>
    </div>
  );
}
