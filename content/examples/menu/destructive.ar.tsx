"use client";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuTrigger,
} from "@/components/okui/menu";
import { EditIcon } from "@/lib/okui/icons/edit";
import { LogOutIcon } from "@/lib/okui/icons/log-out";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `destructive` makes an item red and marks it `data-agent-confirm`, so an agent that drives the
// page asks a person before it presses it. Put these last, after a separator, away from the
// actions people reach for most.
export default function MenuDestructiveExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="secondary" />}>المشروع</MenuTrigger>
      <MenuContent>
        <MenuItem value="rename">
          <MenuItemIcon>
            <Icon icon={EditIcon} />
          </MenuItemIcon>
          إعادة التسمية
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="leave" destructive>
          <MenuItemIcon>
            <Icon icon={LogOutIcon} />
          </MenuItemIcon>
          مغادرة المشروع
        </MenuItem>
        <MenuItem value="delete" destructive shortcut="mod+backspace">
          <MenuItemIcon>
            <Icon icon={TrashIcon} />
          </MenuItemIcon>
          حذف المشروع
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
