import { Fragment } from "react";

import { Icon } from "@/components/okui/icon";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/components/okui/toolbar";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { CutIcon } from "@/lib/okui/icons/cut";
import { LinkIcon } from "@/lib/okui/icons/link";
import { RedoIcon } from "@/lib/okui/icons/redo";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { UndoIcon } from "@/lib/okui/icons/undo";

const actions = [
  { id: "undo", icon: UndoIcon, label: "Undo" },
  { id: "redo", icon: RedoIcon, label: "Redo" },
  { id: "cut", icon: CutIcon, label: "Cut" },
  { id: "copy", icon: CopyIcon, label: "Copy" },
  { id: "bold", icon: TextBoldIcon, label: "Bold" },
  { id: "italic", icon: TextItalicIcon, label: "Italic" },
  { id: "link", icon: LinkIcon, label: "Insert link" },
  { id: "delete", icon: TrashIcon, label: "Delete" },
];

// What a bar does when it does not fit: `wrap` (the default) lets the controls fall onto the next
// line, and `scroll` keeps one line that scrolls along it. Focus moves in the same order in both, and
// the browser scrolls the focused control into view.
export default function ToolbarNarrowExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      {(["wrap", "scroll"] as const).map((overflow) => (
        <div key={overflow} className="flex flex-col items-start gap-1">
          <code dir="ltr" className="text-xs text-muted-foreground">
            overflow="{overflow}"
          </code>
          <Toolbar overflow={overflow} aria-label={`Editing, ${overflow}`} className="w-52">
            {actions.map((action, index) => (
              <Fragment key={action.id}>
                {index === 2 || index === 4 ? <ToolbarSeparator /> : null}
                <ToolbarButton icon aria-label={action.label}>
                  <Icon icon={action.icon} />
                </ToolbarButton>
              </Fragment>
            ))}
          </Toolbar>
        </div>
      ))}
    </div>
  );
}
