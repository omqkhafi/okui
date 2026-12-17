"use client";

import { Command, CommandInput, CommandItem, CommandList } from "@/components/okui/command";

const sizes = ["sm", "default", "lg"] as const;

// A row is a step of the row ladder: `sm` is 28px, `default` 32px and `lg` 36px, with the text and the
// icon of the size. The box is the overlay surface, a float fill under a large shadow, and the
// search is a bare field with a divider under it.
export default function CommandSizesExample() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
      {sizes.map((size) => (
        <Command key={size} size={size} className="[--ok-command-list-height:8rem]">
          <CommandInput aria-label={size} placeholder={size} />
          <CommandList>
            <CommandItem value="one">First command</CommandItem>
            <CommandItem value="two">Second command</CommandItem>
            <CommandItem value="three">Third command</CommandItem>
          </CommandList>
        </Command>
      ))}
    </div>
  );
}
