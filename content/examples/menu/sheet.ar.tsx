"use client";

import { Delete02Icon, Download01Icon, Link01Icon, Share08Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `presentation="sheet"` slides the menu up from the bottom, with a handle, rows tall enough for a
// finger and a swipe down to close. It keeps the menu's roles and keys. A submenu replaces the
// level it came from, and Escape or the arrow back returns to it. `"auto"` is a sheet on a small
// touch screen and a popup elsewhere, and it is the default.
export default function MenuSheetExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      presentation="sheet"
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="outline" />}>الخيارات</MenuTrigger>
      <MenuContent>
        <MenuItem value="share">
          <MenuItemIcon>
            <Icon icon={Share08Icon} />
          </MenuItemIcon>
          مشاركة
        </MenuItem>
        <MenuItem value="copy-link">
          <MenuItemIcon>
            <Icon icon={Link01Icon} />
          </MenuItemIcon>
          نسخ الرابط
        </MenuItem>
        <MenuSub>
          <MenuSubTrigger>
            <MenuItemIcon>
              <Icon icon={Download01Icon} />
            </MenuItemIcon>
            نقل إلى
          </MenuSubTrigger>
          <MenuSubContent>
            <MenuItem value="inbox">الوارد</MenuItem>
            <MenuItem value="archive">الأرشيف</MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuSeparator />
        <MenuItem value="delete" destructive>
          <MenuItemIcon>
            <Icon icon={Delete02Icon} />
          </MenuItemIcon>
          حذف
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
