"use client";

import {
  Command,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandShortcut,
} from "@/components/okui/command";
import { Icon } from "@/components/okui/icon";
import { CardIcon } from "@/lib/okui/icons/card";
import { SettingsIcon } from "@/lib/okui/icons/settings";
import { UserIcon } from "@/lib/okui/icons/user";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A command's `shortcut` runs it from anywhere in the page while the Command is mounted, even
// when the search hides it or another page is open. `CommandShortcut` shows the keys for the
// platform, `⌘P` or `Ctrl+P`, left to right in every language, and the command gets
// `aria-keyshortcuts`. Search for something else and press Ctrl or ⌘ with P.
export default function CommandShortcutsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command
      className="max-w-md"
      onAction={outcome} // @outcome
    >
      <CommandInput placeholder="ابحث في الإعدادات…" />
      <CommandList>
        <CommandGroup>
          <CommandGroupLabel>الإعدادات</CommandGroupLabel>
          <CommandItem value="profile" shortcut="mod+p">
            <CommandItemIcon>
              <Icon icon={UserIcon} />
            </CommandItemIcon>
            الملف الشخصي
            <CommandShortcut />
          </CommandItem>
          <CommandItem value="billing" shortcut="mod+b">
            <CommandItemIcon>
              <Icon icon={CardIcon} />
            </CommandItemIcon>
            الفوترة
            <CommandShortcut />
          </CommandItem>
          <CommandItem value="settings" shortcut="mod+shift+s">
            <CommandItemIcon>
              <Icon icon={SettingsIcon} />
            </CommandItemIcon>
            كل الإعدادات
            <CommandShortcut />
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
