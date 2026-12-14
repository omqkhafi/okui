"use client";

import { Button } from "@/components/okui/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A disabled item stays focusable, so people can find it with the arrow keys, but it cannot run,
// toggle or open. A disabled trigger is a native disabled button; `focusableWhenDisabled` keeps it
// in the tab order, so it can carry a tooltip that says why.
export default function MenuDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Menu
        onAction={outcome} // @outcome
      >
        <MenuTrigger render={<Button variant="secondary" />}>Document</MenuTrigger>
        <MenuContent>
          <MenuItem value="undo" shortcut="mod+z" disabled>
            Undo
          </MenuItem>
          <MenuItem value="redo" shortcut="mod+shift+z">
            Redo
          </MenuItem>
          <MenuSeparator />
          <MenuCheckboxItem value="autosave" defaultChecked disabled>
            Autosave
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup defaultValue="pdf">
            <MenuGroupLabel>Export as</MenuGroupLabel>
            <MenuRadioItem value="pdf">PDF</MenuRadioItem>
            <MenuRadioItem value="docx" disabled>
              Word
            </MenuRadioItem>
            <MenuRadioItem value="markdown">Markdown</MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger disabled>Move to</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem value="archive">Archive</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger disabled render={<Button variant="secondary" />}>
          Locked
        </MenuTrigger>
        <MenuContent>
          <MenuItem>Unlock</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger disabled focusableWhenDisabled render={<Button variant="secondary" />}>
          Locked, in the tab order
        </MenuTrigger>
        <MenuContent>
          <MenuItem>Unlock</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
