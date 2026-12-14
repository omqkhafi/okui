"use client";

import { Button } from "@/components/okui/button";
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPage,
  createCommandController,
} from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome
import * as React from "react";

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

// A controller reads and drives one Command from anywhere: the highlight, the search text and the
// pages, `push()` and `pop()` to open and leave a page, `run()` to run the highlighted command or
// a named one, and `focus()` to focus the field.
export default function CommandControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [palette] = React.useState(() => createCommandController());
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => palette.push("theme")}>
          Open themes
        </Button>
        <Button variant="secondary" size="sm" onClick={() => palette.pop()}>
          Back
        </Button>
        <Button variant="secondary" size="sm" onClick={() => palette.setValue("dark")}>
          Highlight Dark
        </Button>
        <Button variant="secondary" size="sm" onClick={() => palette.setQuery("li")}>
          Search “li”
        </Button>
        <Button variant="secondary" size="sm" onClick={() => palette.run()}>
          Run highlighted
        </Button>
        <Button variant="secondary" size="sm" onClick={() => palette.focus()}>
          Focus
        </Button>
      </div>
      <Command
        controller={palette}
        onAction={outcome} // @outcome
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
    </div>
  );
}
