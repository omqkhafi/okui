import { Icon } from "@/components/okui/icon";
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/okui/toolbar";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";

// `variant` is the look of the controls inside: flat (`ghost`, the default), with an edge
// (`outline`) or with a light fill (`secondary`). Buttons, links and toggles all follow it. `surface`
// is the bar's own box: `outline`, `soft` or `bare`.
export default function ToolbarVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      {(["ghost", "outline", "secondary"] as const).map((variant) => (
        <Toolbar key={variant} variant={variant} aria-label={`Formatting, ${variant}`}>
          <ToolbarToggleGroup multiple aria-label="Text style">
            <ToolbarToggleItem value="bold" aria-label="Bold">
              <Icon icon={TextBoldIcon} />
            </ToolbarToggleItem>
            <ToolbarToggleItem value="italic" aria-label="Italic">
              <Icon icon={TextItalicIcon} />
            </ToolbarToggleItem>
            <ToolbarToggleItem value="underline" aria-label="Underline">
              <Icon icon={TextUnderlineIcon} />
            </ToolbarToggleItem>
          </ToolbarToggleGroup>
          <ToolbarSeparator />
          <ToolbarButton>Insert</ToolbarButton>
          <ToolbarButton>Format</ToolbarButton>
        </Toolbar>
      ))}
      <Toolbar surface="soft" aria-label="Formatting, soft surface">
        <ToolbarButton>Cut</ToolbarButton>
        <ToolbarButton>Copy</ToolbarButton>
        <ToolbarButton>Paste</ToolbarButton>
      </Toolbar>
      <Toolbar surface="bare" variant="outline" aria-label="Formatting, bare surface">
        <ToolbarButton>Cut</ToolbarButton>
        <ToolbarButton>Copy</ToolbarButton>
        <ToolbarButton>Paste</ToolbarButton>
      </Toolbar>
    </div>
  );
}
