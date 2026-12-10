"use client";

import {
  Home01Icon,
  InboxIcon,
  Logout01Icon,
  Moon02Icon,
  Settings02Icon,
} from "@hugeicons/core-free-icons";

import { Command, CommandEmpty, CommandInput, CommandList } from "@/components/okui/command";
import type { CommandListData } from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `items` takes the commands as data: commands, plain strings, groups and separators. A command
// with its own `items` opens them as a page, `keywords` add words the search matches, and
// `icon` and `destructive` are OKUI's. A `CommandList` with nothing in it draws them, ranked as
// the user types, and a `shortcut` runs its command from anywhere while the list is mounted.
const commands: CommandListData = [
  {
    type: "group",
    label: "Navigation",
    items: [
      { value: "home", label: "Go home", icon: Home01Icon, keywords: ["start"] },
      { value: "inbox", label: "Open inbox", icon: InboxIcon, shortcut: "mod+i" },
    ],
  },
  { type: "separator" },
  {
    type: "group",
    label: "Preferences",
    items: [
      {
        value: "theme",
        label: "Change theme…",
        icon: Moon02Icon,
        items: [
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
          { value: "system", label: "System" },
        ],
      },
      { value: "settings", label: "Settings", icon: Settings02Icon, shortcut: "mod+," },
      { value: "sign-out", label: "Sign out", icon: Logout01Icon, destructive: true },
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
