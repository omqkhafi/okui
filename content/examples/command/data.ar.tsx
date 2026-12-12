"use client";

import { Command, CommandEmpty, CommandInput, CommandList } from "@/components/okui/command";
import type { CommandListData } from "@/components/okui/command";
import { HomeIcon } from "@/lib/okui/icons/home";
import { InboxIcon } from "@/lib/okui/icons/inbox";
import { LogOutIcon } from "@/lib/okui/icons/log-out";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { SettingsIcon } from "@/lib/okui/icons/settings";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `items` takes the commands as data: commands, plain strings, groups and separators. A command
// with its own `items` opens them as a page, `keywords` add words the search matches, and
// `icon` and `destructive` are OKUI's. A `CommandList` with nothing in it draws them, ranked as
// the user types, and a `shortcut` runs its command from anywhere while the list is mounted.
const commands: CommandListData = [
  {
    type: "group",
    label: "التنقل",
    items: [
      { value: "home", label: "الذهاب إلى الرئيسية", icon: HomeIcon, keywords: ["بداية"] },
      { value: "inbox", label: "فتح صندوق الوارد", icon: InboxIcon, shortcut: "mod+i" },
    ],
  },
  { type: "separator" },
  {
    type: "group",
    label: "التفضيلات",
    items: [
      {
        value: "theme",
        label: "تغيير السمة…",
        icon: MoonIcon,
        items: [
          { value: "light", label: "فاتح" },
          { value: "dark", label: "داكن" },
          { value: "system", label: "النظام" },
        ],
      },
      { value: "settings", label: "الإعدادات", icon: SettingsIcon, shortcut: "mod+," },
      { value: "sign-out", label: "تسجيل الخروج", icon: LogOutIcon, destructive: true },
    ],
  },
];

export default function CommandDataExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command
      className="max-w-md"
      items={commands}
      onAction={outcome} // @outcome
    >
      <CommandInput />
      <CommandEmpty />
      <CommandList />
    </Command>
  );
}
