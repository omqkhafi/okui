import {
  Link01Icon,
  TextBoldIcon,
  TextItalicIcon,
  TextStrikethroughIcon,
} from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Separator } from "@/components/okui/separator";
import { Toggle, ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// A group and a lone toggle side by side. Each group is its own tab stop.
export default function ToggleGroupEditorExample() {
  return (
    <div className="flex items-center gap-2" role="toolbar" aria-label="Editor">
      <ToggleGroup multiple spacing={0} variant="outline" aria-label="Text formatting">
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
      <Toggle variant="outline" aria-label="Link">
        <Icon icon={Link01Icon} />
      </Toggle>
    </div>
  );
}
