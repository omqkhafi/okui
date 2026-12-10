import {
  Copy01Icon,
  Delete02Icon,
  Link01Icon,
  RedoIcon,
  ScissorIcon,
  TextBoldIcon,
  TextItalicIcon,
  UndoIcon,
} from "@hugeicons/core-free-icons";

import { Fragment } from "react";

import { Icon } from "@/components/okui/icon";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/components/okui/toolbar";

const actions = [
  { id: "undo", icon: UndoIcon, label: "تراجع" },
  { id: "redo", icon: RedoIcon, label: "إعادة" },
  { id: "cut", icon: ScissorIcon, label: "قص" },
  { id: "copy", icon: Copy01Icon, label: "نسخ" },
  { id: "bold", icon: TextBoldIcon, label: "غامق" },
  { id: "italic", icon: TextItalicIcon, label: "مائل" },
  { id: "link", icon: Link01Icon, label: "إدراج رابط" },
  { id: "delete", icon: Delete02Icon, label: "حذف" },
];

// What a bar does when it does not fit: `wrap` (the default) lets the controls fall onto the next
// line, and `scroll` keeps one line that scrolls along it. Focus moves in the same order in both, and
// the browser scrolls the focused control into view.
export default function ToolbarNarrowExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      {(["wrap", "scroll"] as const).map((overflow) => (
        <Toolbar
          key={overflow}
          overflow={overflow}
          aria-label={`التحرير، ${overflow}`}
          className="w-52"
        >
          {actions.map((action, index) => (
            <Fragment key={action.id}>
              {index === 2 || index === 4 ? <ToolbarSeparator /> : null}
              <ToolbarButton icon aria-label={action.label}>
                <Icon icon={action.icon} />
              </ToolbarButton>
            </Fragment>
          ))}
        </Toolbar>
      ))}
    </div>
  );
}
