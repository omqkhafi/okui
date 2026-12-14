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
import { DownloadIcon } from "@/lib/okui/icons/download";
import { LinkIcon } from "@/lib/okui/icons/link";
import { MailIcon } from "@/lib/okui/icons/mail";
import { ReplyIcon } from "@/lib/okui/icons/reply";
import { ShareIcon } from "@/lib/okui/icons/share";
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
      <MenuTrigger render={<Button variant="secondary" />}>
        <Icon icon={ShareIcon} data-icon="inline-start" />
        مشاركة
      </MenuTrigger>
      <MenuContent>
        <MenuItem value="copy-link">
          <MenuItemIcon>
            <Icon icon={LinkIcon} />
          </MenuItemIcon>
          نسخ الرابط
        </MenuItem>
        <MenuItem value="email">
          <MenuItemIcon>
            <Icon icon={MailIcon} />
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
            <Icon icon={DownloadIcon} />
          </MenuItemIcon>
          تنزيل
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="report">الإبلاغ عن مشكلة</MenuItem>
      </MenuContent>
    </Menu>
  );
}
