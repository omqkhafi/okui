"use client";

import { Delete02Icon, Edit02Icon, LogoutSquare01Icon } from "@hugeicons/core-free-icons";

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
      <MenuTrigger render={<Button variant="outline" />}>المشروع</MenuTrigger>
      <MenuContent>
        <MenuItem value="rename">
          <MenuItemIcon>
            <Icon icon={Edit02Icon} />
          </MenuItemIcon>
          إعادة التسمية
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="leave" destructive>
          <MenuItemIcon>
            <Icon icon={LogoutSquare01Icon} />
          </MenuItemIcon>
          مغادرة المشروع
        </MenuItem>
        <MenuItem value="delete" destructive shortcut="mod+backspace">
          <MenuItemIcon>
            <Icon icon={Delete02Icon} />
          </MenuItemIcon>
          حذف المشروع
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
