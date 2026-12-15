"use client";

import {
  Command,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { Kbd } from "@/components/okui/kbd";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `CommandFooter` is a band under the list, outside it, so it stays while the list scrolls. Here it
// says the keys, drawn with `Kbd` for the reader's platform. The words are for the eye: a dialog
// would say them aloud with its `description`.
export default function CommandFooterExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command
      className="max-w-md"
      onAction={outcome} // @outcome
    >
      <CommandInput placeholder="Search the docs…" />
      <CommandEmpty />
      <CommandList>
        <CommandGroup>
          <CommandGroupLabel>Guides</CommandGroupLabel>
          <CommandItem value="installation">Installation</CommandItem>
          <CommandItem value="styling">Styling</CommandItem>
          <CommandItem value="composition">Composition</CommandItem>
        </CommandGroup>
      </CommandList>
      <CommandFooter aria-hidden="true">
        <span className="inline-flex items-center gap-1.5">
          <Kbd keys="ArrowUp" size="sm" variant="soft" decorative />
          <Kbd keys="ArrowDown" size="sm" variant="soft" decorative />
          Move
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd keys="Enter" size="sm" variant="soft" decorative />
          Open
        </span>
        <span className="ms-auto inline-flex items-center gap-1.5">
          <Kbd keys="mod+k" size="sm" variant="soft" decorative />
          Toggle
        </span>
      </CommandFooter>
    </Command>
  );
}
