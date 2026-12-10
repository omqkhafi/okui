"use client";

import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPage,
} from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome
import * as React from "react";

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

// The highlighted command, the search text and the stack of open pages are three separate values:
// pass one with its change callback to control it, or `defaultValue`, `defaultQuery` and
// `defaultPages` to start it. `value` is the highlight, not a choice, and it moves with the arrow
// keys and the pointer; `onAction` reports the command that ran. The callbacks also get `details`,
// with the reason and `cancel()` to refuse the change.
export default function CommandControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [value, setValue] = React.useState<string | null>("dark");
  const [query, setQuery] = React.useState("");
  const [pages, setPages] = React.useState<string[]>(["theme"]);
  React.useEffect(() => outcome({ value, query, pages }), [value, query, pages, outcome]); // @outcome
  return (
    <Command
      className="max-w-md"
      value={value}
      onValueChange={setValue}
      query={query}
      onQueryChange={setQuery}
      pages={pages}
      onPagesChange={setPages}
    >
      <CommandInput />
      <CommandList>
        <CommandPage>
          <CommandItem value="theme" page="theme">
            Change theme…
          </CommandItem>
        </CommandPage>
        <CommandPage value="theme">
          {themes.map((theme) => (
            <CommandItem key={theme.value} value={theme.value}>
              {theme.label}
            </CommandItem>
          ))}
        </CommandPage>
      </CommandList>
    </Command>
  );
}
