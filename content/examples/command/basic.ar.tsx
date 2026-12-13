"use client";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/okui/command";
import { Icon } from "@/components/okui/icon";
import { CalculatorIcon } from "@/lib/okui/icons/calculator";
import { CalendarIcon } from "@/lib/okui/icons/calendar";
import { CardIcon } from "@/lib/okui/icons/card";
import { SettingsIcon } from "@/lib/okui/icons/settings";
import { SmileIcon } from "@/lib/okui/icons/smile";
import { UserIcon } from "@/lib/okui/icons/user";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A search field over an always-open list. Typing narrows it and highlights the best match, the
// arrow keys move the highlight while focus stays in the field, and Enter runs it: `onAction`
// hears the `value`. Groups and separators disappear while the search leaves them empty, and a
// disabled command is skipped by the arrow keys.
export default function CommandBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command
      className="max-w-md"
      onAction={outcome} // @outcome
    >
      <CommandInput />
      <CommandEmpty />
      <CommandList>
        <CommandGroup>
          <CommandGroupLabel>اقتراحات</CommandGroupLabel>
          <CommandItem value="calendar">
            <CommandItemIcon>
              <Icon icon={CalendarIcon} />
            </CommandItemIcon>
            التقويم
          </CommandItem>
          <CommandItem value="emoji">
            <CommandItemIcon>
              <Icon icon={SmileIcon} />
            </CommandItemIcon>
            البحث عن إيموجي
          </CommandItem>
          <CommandItem value="calculator" disabled>
            <CommandItemIcon>
              <Icon icon={CalculatorIcon} />
            </CommandItemIcon>
            الآلة الحاسبة
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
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
          <CommandItem value="settings" shortcut="mod+,">
            <CommandItemIcon>
              <Icon icon={SettingsIcon} />
            </CommandItemIcon>
            الإعدادات
            <CommandShortcut />
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
