"use client";

import {
  Command,
  CommandBreadcrumb,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandList,
  CommandPage,
  createCommandController,
} from "@/components/okui/command";
import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { UsersIcon } from "@/lib/okui/icons/users";
import { useOutcome } from "@/docs/outcome"; // @outcome
import * as React from "react";

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

const teams = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
  { value: "marketing", label: "Marketing" },
];

// A command's `page` opens the `CommandPage` with that value. An unnamed page is the first. The
// breadcrumb shows the open pages, Backspace in an empty field goes back and puts the earlier
// search back, and Escape clears the search first and then goes back. A command can go back too,
// with `pop()` on a controller.
export default function CommandPagesExample() {
  const outcome = useOutcome(); // @outcome
  const [palette] = React.useState(() => createCommandController());
  const [pages, setPages] = React.useState<string[]>([]);
  return (
    <Command
      className="max-w-md"
      controller={palette}
      pages={pages}
      onPagesChange={setPages}
      onAction={(value) => {
        outcome(value); // @outcome
        if (value === "back") palette.pop();
      }}
    >
      <CommandBreadcrumb labels={{ theme: "Theme", teams: "Teams" }} />
      <CommandInput placeholder={pages.length ? "Search… (Backspace goes back)" : undefined} />
      <CommandEmpty />
      <CommandList>
        <CommandPage>
          <CommandGroup>
            <CommandGroupLabel>Workspace</CommandGroupLabel>
            <CommandItem value="theme" page="theme">
              <CommandItemIcon>
                <Icon icon={MoonIcon} />
              </CommandItemIcon>
              Change theme…
            </CommandItem>
            <CommandItem value="teams" page="teams">
              <CommandItemIcon>
                <Icon icon={UsersIcon} />
              </CommandItemIcon>
              Switch team…
            </CommandItem>
          </CommandGroup>
        </CommandPage>
        <CommandPage value="theme">
          {themes.map((theme) => (
            <CommandItem key={theme.value} value={theme.value}>
              {theme.label}
            </CommandItem>
          ))}
        </CommandPage>
        <CommandPage value="teams">
          {teams.map((team) => (
            <CommandItem key={team.value} value={team.value}>
              {team.label}
            </CommandItem>
          ))}
        </CommandPage>
        {pages.length > 0 ? (
          <CommandItem value="back">
            <CommandItemIcon>
              <Icon icon={ChevronLeftIcon} />
            </CommandItemIcon>
            Go back
          </CommandItem>
        ) : null}
      </CommandList>
    </Command>
  );
}
