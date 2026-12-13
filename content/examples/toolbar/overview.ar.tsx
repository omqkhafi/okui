import { Icon } from "@/components/okui/icon";
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/okui/toolbar";
import { AlignCenterIcon } from "@/lib/okui/icons/align-center";
import { AlignLeftIcon } from "@/lib/okui/icons/align-left";
import { AlignRightIcon } from "@/lib/okui/icons/align-right";
import { LinkIcon } from "@/lib/okui/icons/link";
import { ListIcon } from "@/lib/okui/icons/list";
import { ListOrderedIcon } from "@/lib/okui/icons/list-ordered";
import { RedoIcon } from "@/lib/okui/icons/redo";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";
import { UndoIcon } from "@/lib/okui/icons/undo";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A text editor's bar. Tab enters it once and the arrow keys move along it, through the toggle groups
// too: they add no tab stop of their own. Moving focus never presses a toggle; Space and Enter do.
// Home and End jump to the ends, and `overflow="scroll"` keeps the bar on one line on a narrow screen.
// A list icon mirrors in RTL by itself; the align icons do not, so they are turned with `rtl:-scale-x-100`.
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
          <Icon icon={AlignLeftIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="center" aria-label="محاذاة إلى الوسط">
          <Icon icon={AlignCenterIcon} />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="end" aria-label="محاذاة إلى النهاية">
          <Icon icon={AlignRightIcon} className="rtl:-scale-x-100" />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarToggleGroup
        aria-label="القائمة"
        onValueChange={(value) => outcome(value, "القائمة")} // @outcome
      >
        <ToolbarToggleItem value="bulleted" aria-label="قائمة نقطية">
          <Icon icon={ListIcon} />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="numbered" aria-label="قائمة مرقمة">
          <Icon icon={ListOrderedIcon} />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton
        icon
        aria-label="إدراج رابط"
        onClick={() => outcome("link", "إجراء")} // @outcome
      >
        <Icon icon={LinkIcon} />
      </ToolbarButton>
    </Toolbar>
  );
}
