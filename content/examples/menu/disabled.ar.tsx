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
        <MenuTrigger render={<Button variant="secondary" />}>المستند</MenuTrigger>
        <MenuContent>
          <MenuItem value="undo" shortcut="mod+z" disabled>
            تراجع
          </MenuItem>
          <MenuItem value="redo" shortcut="mod+shift+z">
            إعادة
          </MenuItem>
          <MenuSeparator />
          <MenuCheckboxItem value="autosave" defaultChecked disabled>
            حفظ تلقائي
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup defaultValue="pdf">
            <MenuGroupLabel>تصدير بصيغة</MenuGroupLabel>
            <MenuRadioItem value="pdf">PDF</MenuRadioItem>
            <MenuRadioItem value="docx" disabled>
              Word
            </MenuRadioItem>
            <MenuRadioItem value="markdown">Markdown</MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger disabled>نقل إلى</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem value="archive">أرشفة</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger disabled render={<Button variant="secondary" />}>
          مقفلة
        </MenuTrigger>
        <MenuContent>
          <MenuItem>فتح القفل</MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger disabled focusableWhenDisabled render={<Button variant="secondary" />}>
          مقفلة، ضمن ترتيب Tab
        </MenuTrigger>
        <MenuContent>
          <MenuItem>فتح القفل</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
