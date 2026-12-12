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
    <Toolbar aria-label="تنسيق النص" overflow="scroll">
      <ToolbarButton
        icon
        aria-label="تراجع"
        onClick={() => outcome("undo", "إجراء")} // @outcome
      >
        <Icon icon={UndoIcon} />
      </ToolbarButton>
      <ToolbarButton
        icon
        aria-label="إعادة"
        onClick={() => outcome("redo", "إجراء")} // @outcome
      >
        <Icon icon={RedoIcon} />
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarToggleGroup
        multiple
        defaultValue={["bold"]}
        aria-label="نمط النص"
        onValueChange={(value) => outcome(value, "نمط النص")} // @outcome
      >
        <ToolbarToggleItem value="bold" aria-label="غامق">
          <Icon icon={TextBoldIcon} />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="italic" aria-label="مائل">
          <Icon icon={TextItalicIcon} />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="underline" aria-label="تسطير">
          <Icon icon={TextUnderlineIcon} />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup
        defaultValue={["start"]}
        deselectable={false}
        aria-label="المحاذاة"
        onValueChange={(value) => outcome(value, "المحاذاة")} // @outcome
      >
        <ToolbarToggleItem value="start" aria-label="محاذاة إلى البداية">
          <Icon icon={TextAlignStartIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="center" aria-label="محاذاة إلى الوسط">
          <Icon icon={TextAlignCenterIcon} />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="end" aria-label="محاذاة إلى النهاية">
          <Icon icon={TextAlignEndIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup
        aria-label="القائمة"
        onValueChange={(value) => outcome(value, "القائمة")} // @outcome
      >
        <ToolbarToggleItem value="bulleted" aria-label="قائمة نقطية">
          <Icon icon={LeftToRightListBulletIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="numbered" aria-label="قائمة مرقمة">
          <Icon icon={LeftToRightListNumberIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton
        icon
        aria-label="إدراج رابط"
        onClick={() => outcome("link", "إجراء")} // @outcome
      >
        <Icon icon={Link01Icon} />
      </ToolbarButton>
    </Toolbar>
  );
}
