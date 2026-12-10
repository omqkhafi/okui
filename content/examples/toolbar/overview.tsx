import {
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Link01Icon,
  RedoIcon,
  TextAlignCenterIcon,
  TextAlignEndIcon,
  TextAlignStartIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
  UndoIcon,
} from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/okui/toolbar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A text editor's bar. Tab enters it once and the arrow keys move along it, through the toggle groups
// too: they add no tab stop of their own. Moving focus never presses a toggle; Space and Enter do.
// Home and End jump to the ends, and `overflow="scroll"` keeps the bar on one line on a narrow screen.
// Icons that draw a side (align to the start, a list) are turned over in RTL with `rtl:-scale-x-100`.
export default function ToolbarOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Toolbar aria-label="Text formatting" overflow="scroll">
      <ToolbarButton
        icon
        aria-label="Undo"
        onClick={() => outcome("undo", "Action")} // @outcome
      >
        <Icon icon={UndoIcon} />
      </ToolbarButton>
      <ToolbarButton
        icon
        aria-label="Redo"
        onClick={() => outcome("redo", "Action")} // @outcome
      >
        <Icon icon={RedoIcon} />
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarToggleGroup
        multiple
        defaultValue={["bold"]}
        aria-label="Text style"
        onValueChange={(value) => outcome(value, "Text style")} // @outcome
      >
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
      <ToolbarToggleGroup
        defaultValue={["start"]}
        deselectable={false}
        aria-label="Alignment"
        onValueChange={(value) => outcome(value, "Alignment")} // @outcome
      >
        <ToolbarToggleItem value="start" aria-label="Align to the start">
          <Icon icon={TextAlignStartIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="center" aria-label="Align to the center">
          <Icon icon={TextAlignCenterIcon} />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="end" aria-label="Align to the end">
          <Icon icon={TextAlignEndIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup
        aria-label="List"
        onValueChange={(value) => outcome(value, "List")} // @outcome
      >
        <ToolbarToggleItem value="bulleted" aria-label="Bulleted list">
          <Icon icon={LeftToRightListBulletIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="numbered" aria-label="Numbered list">
          <Icon icon={LeftToRightListNumberIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton
        icon
        aria-label="Insert link"
        onClick={() => outcome("link", "Action")} // @outcome
      >
        <Icon icon={Link01Icon} />
      </ToolbarButton>
    </Toolbar>
  );
}
