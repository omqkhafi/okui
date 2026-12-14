"use client";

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
import { DownloadIcon } from "@/lib/okui/icons/download";
import { LinkIcon } from "@/lib/okui/icons/link";
import { ShareIcon } from "@/lib/okui/icons/share";
import { TrashIcon } from "@/lib/okui/icons/trash";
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
      <MenuTrigger render={<Button variant="secondary" />}>الخيارات</MenuTrigger>
      <MenuContent>
        <MenuItem value="share">
          <MenuItemIcon>
            <Icon icon={ShareIcon} />
          </MenuItemIcon>
          مشاركة
        </MenuItem>
        <MenuItem value="copy-link">
          <MenuItemIcon>
            <Icon icon={LinkIcon} />
          </MenuItemIcon>
          نسخ الرابط
        </MenuItem>
        <MenuSub>
          <MenuSubTrigger>
            <MenuItemIcon>
              <Icon icon={DownloadIcon} />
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
            <Icon icon={TrashIcon} />
          </MenuItemIcon>
          حذف
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
