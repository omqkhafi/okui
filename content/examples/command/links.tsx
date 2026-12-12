"use client";

import { Command, CommandInput, CommandItem, CommandList } from "@/components/okui/command";

const pages = [
  { id: "composition", label: "Composition" },
  { id: "installation", label: "Installation" },
  { id: "styling", label: "Styling" },
];

// `render` makes a command an anchor. Enter follows the highlighted link, and a click with a
// modifier key keeps the browser's own behavior (a new tab, say). The link here only moves to a
// place on this page.
export default function CommandLinksExample() {
  return (
    <Command className="max-w-md">
      <CommandInput placeholder="Search the docs…" />
      <CommandList>
        {pages.map((page) => (
          <CommandItem
            key={page.id}
            value={page.id}
            label={page.label}
            render={<a href={`#${page.id}`} />}
          >
            {page.label}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}
