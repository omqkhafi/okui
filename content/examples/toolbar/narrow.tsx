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
  { id: "undo", icon: UndoIcon, label: "Undo" },
  { id: "redo", icon: RedoIcon, label: "Redo" },
  { id: "cut", icon: ScissorIcon, label: "Cut" },
  { id: "copy", icon: Copy01Icon, label: "Copy" },
  { id: "bold", icon: TextBoldIcon, label: "Bold" },
  { id: "italic", icon: TextItalicIcon, label: "Italic" },
  { id: "link", icon: Link01Icon, label: "Insert link" },
  { id: "delete", icon: Delete02Icon, label: "Delete" },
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
          aria-label={`Editing, ${overflow}`}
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
