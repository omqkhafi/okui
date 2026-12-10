"use client";

import { Menu, MenuContent, MenuItem, MenuTrigger, Menubar } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const boxes = ["Inbox", "Drafts", "Archive"];

// `orientation="vertical"` moves between the triggers with Up and Down. The arrow toward the popup
// opens it, which is Right in English and Left in Arabic, and the arrow back closes it and returns
// to the trigger. A vertical bar opens its menus to the side.
export default function MenubarVerticalExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menubar orientation="vertical" aria-label="Mailboxes" className="w-44">
      {boxes.map((box) => (
        <Menu
          key={box}
          onAction={outcome} // @outcome
        >
          <MenuTrigger>{box}</MenuTrigger>
          <MenuContent>
            <MenuItem value={`open ${box}`}>Open {box}</MenuItem>
            <MenuItem value={`read ${box}`}>Mark all as read</MenuItem>
          </MenuContent>
        </Menu>
      ))}
    </Menubar>
  );
}
