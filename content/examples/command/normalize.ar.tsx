"use client";

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = ["أحمد", "إسلام", "مُحَمَّد", "مدرسة", "Café", "Zoë"];

// The default filter ignores case, Latin accents and Arabic diacritics, treats every alef and hamza
// as one letter, ta marbuta as heh, alef maqsura as yeh, and Arabic, Persian and Western digits as
// the same digit, and marks what matched in the text as it was written.
export default function CommandNormalizeExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Command
      className="max-w-md"
      onAction={outcome} // @outcome
    >
      <CommandInput placeholder="جرّب احمد أو اسلام أو محمد أو مدرسه أو cafe" />
      <CommandEmpty />
      <CommandList>
        {people.map((person) => (
          <CommandItem key={person} value={person}>
            {person}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}
