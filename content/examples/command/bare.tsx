"use client";

import { Button } from "@/components/okui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/okui/popover";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A command set into a surface that is already one, such as a popover, takes `surface="bare"`: no
// fill, no edge and no shadow of its own, so the popover's is the only one in the stack.
export default function CommandBareExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Pick a language</PopoverTrigger>
      <PopoverContent className="w-64 gap-0 p-0">
        <Command
          surface="bare"
          onAction={outcome} // @outcome
        >
          <CommandInput placeholder="Search languages…" />
          <CommandEmpty />
          <CommandList>
            <CommandItem value="arabic">Arabic</CommandItem>
            <CommandItem value="english">English</CommandItem>
            <CommandItem value="french">French</CommandItem>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
