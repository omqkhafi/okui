// SPDX-License-Identifier: Apache-2.0
"use client";

import { Card } from "@/components/okui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
} from "@/components/okui/command";
import { Icon } from "@/components/okui/icon";
import { Kbd } from "@/components/okui/kbd";
import { CalendarIcon } from "@/lib/okui/icons/calendar";
import { FileIcon } from "@/lib/okui/icons/file";
import { InboxIcon } from "@/lib/okui/icons/inbox";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { SettingsIcon } from "@/lib/okui/icons/settings";
import { TranslateIcon } from "@/lib/okui/icons/translate";
import { UserAddIcon } from "@/lib/okui/icons/user-add";

import type { SceneProps } from "./scene";

const COPY = {
  en: {
    name: "Command menu",
    search: "Type a command",
    empty: "No command matches.",
    go: "Go to",
    act: "Actions",
    inbox: "Inbox",
    calendar: "Calendar",
    settings: "Settings",
    invoice: "New invoice",
    invite: "Invite a person",
    theme: "Dark mode",
    language: "Arabic",
  },
  ar: {
    name: "قائمة الأوامر",
    search: "اكتب أمرًا",
    empty: "لا أمر مطابق.",
    go: "انتقل إلى",
    act: "إجراءات",
    inbox: "الوارد",
    calendar: "التقويم",
    settings: "الإعدادات",
    invoice: "فاتورة جديدة",
    invite: "دعوة شخص",
    theme: "الوضع الداكن",
    language: "الإنجليزية",
  },
} as const;

// The caps are drawn by hand and no command has a `shortcut`: a shortcut would be live on the whole
// page, over the site's own.
const GROUPS = [
  [
    "go",
    [
      ["inbox", InboxIcon, "g then i"],
      ["calendar", CalendarIcon, "g then c"],
      ["settings", SettingsIcon, "mod+s"],
    ],
  ],
  [
    "act",
    [
      ["invoice", FileIcon, "mod+i"],
      ["invite", UserAddIcon, "mod+shift+i"],
      ["theme", MoonIcon, "mod+shift+l"],
      ["language", TranslateIcon, "mod+shift+a"],
    ],
  ],
] as const;

export function CommandsScene({ lang }: SceneProps) {
  const t = COPY[lang];
  return (
    <Card className="py-2">
      <Command variant="bare" aria-label={t.name}>
        <CommandInput placeholder={t.search} />
        <CommandList className="max-h-80">
          <CommandEmpty>{t.empty}</CommandEmpty>
          {GROUPS.map(([group, items]) => (
            <CommandGroup key={group}>
              <CommandGroupLabel>{t[group]}</CommandGroupLabel>
              {items.map(([id, icon, keys]) => (
                <CommandItem key={id} value={t[id]}>
                  <CommandItemIcon>
                    <Icon icon={icon} />
                  </CommandItemIcon>
                  {t[id]}
                  <span className="ms-auto">
                    <Kbd keys={keys} />
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </Card>
  );
}
