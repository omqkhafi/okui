"use client";

import { Command, CommandInput, CommandItem, CommandList } from "@/components/okui/command";

const variants = ["outline", "soft", "bare"] as const;

// The same three looks as every field: `outline` has the edge, `soft` a fill with no edge, and
// `bare` no box, for a container that draws its own. `focusRing` adds the soft halo while the
// field has the keyboard, off by default. A `FieldLookProvider` sets both for a whole tree.
export default function CommandVariantsExample() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
      {variants.map((variant, index) => (
        <Command
          key={variant}
          variant={variant}
          focusRing={index === 0}
          className="[--ok-command-list-height:8rem]"
        >
          <CommandInput aria-label={variant} placeholder={variant} />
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
