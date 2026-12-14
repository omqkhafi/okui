import { Icon } from "@/components/okui/icon";
import {
  Toolbar,
  ToolbarButton,
  ToolbarInput,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/okui/toolbar";
import { LinkIcon } from "@/lib/okui/icons/link";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";

// `size` sets the height of everything inside: buttons, icon buttons, toggles and the field. An
// `icon` button is the square of the same size, and the corners keep fitting the bar.
export default function ToolbarSizesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <div key={size} className="flex flex-col items-start gap-1">
          <code dir="ltr" className="text-xs text-muted-foreground">
            size="{size}"
          </code>
          <Toolbar size={size} aria-label={`Formatting, ${size}`}>
            <ToolbarToggleGroup multiple aria-label="Text style">
              <ToolbarToggleItem value="bold" aria-label="Bold">
                <Icon icon={TextBoldIcon} />
              </ToolbarToggleItem>
              <ToolbarToggleItem value="italic" aria-label="Italic">
                <Icon icon={TextItalicIcon} />
              </ToolbarToggleItem>
            </ToolbarToggleGroup>
            <ToolbarSeparator />
            <ToolbarButton icon aria-label="Insert link">
              <Icon icon={LinkIcon} />
            </ToolbarButton>
            <ToolbarButton>Insert</ToolbarButton>
            <ToolbarInput aria-label="Find" placeholder="Find" className="w-28" />
          </Toolbar>
        </div>
      ))}
    </div>
  );
}
