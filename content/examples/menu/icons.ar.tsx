"use client";

import {
  Download01Icon,
  Link01Icon,
  Mail01Icon,
  ReplyIcon,
  Share08Icon,
} from "@hugeicons/core-free-icons";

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

// An icon goes in a `MenuItemIcon`, so screen readers and typeahead skip it. Once some items have
// an icon, the ones without line up with them: Report has none and still starts with the text.
// `Icon` flips the arrows that point a way, like the reply arrow, in RTL pages.
export default function MenuIconsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Menu
      onAction={outcome} // @outcome
    >
      <MenuTrigger render={<Button variant="outline" />}>
        <Icon icon={Share08Icon} data-icon="inline-start" />
        مشاركة
      </MenuTrigger>
      <MenuContent>
        <MenuItem value="copy-link">
          <MenuItemIcon>
            <Icon icon={Link01Icon} />
          </MenuItemIcon>
          نسخ الرابط
        </MenuItem>
        <MenuItem value="email">
          <MenuItemIcon>
            <Icon icon={Mail01Icon} />
          </MenuItemIcon>
          بريد إلكتروني
        </MenuItem>
        <MenuItem value="reply">
          <MenuItemIcon>
            <Icon icon={ReplyIcon} />
          </MenuItemIcon>
          رد
        </MenuItem>
        <MenuItem value="download">
          <MenuItemIcon>
            <Icon icon={Download01Icon} />
          </MenuItemIcon>
          تنزيل
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="report">الإبلاغ عن مشكلة</MenuItem>
      </MenuContent>
    </Menu>
  );
}
