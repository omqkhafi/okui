"use client";

import * as React from "react";

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  createHoverCardController,
} from "@/components/okui/popover";

type Person = { handle: string; name: string; bio: string };

const people: Person[] = [
  { handle: "@hollis", name: "Hollis Grant", bio: "Design engineer, payments." },
  { handle: "@ines", name: "Inès Moreau", bio: "Product designer, checkout." },
  { handle: "@kofi", name: "Kofi Mensah", bio: "Engineering manager, platform." },
];

// One card for many links. Each trigger passes its person as `payload` and connects through the same
// controller; the content reads the payload from its state. Only the link whose card is showing has
// `data-open`.
export default function PopoverHoverSharedExample() {
  const [card] = React.useState(() => createHoverCardController<Person>());
  return (
    <div className="flex flex-col items-center gap-3">
      <ul className="m-0 flex list-none flex-wrap justify-center gap-4 p-0">
        {people.map((person) => (
          <li key={person.handle}>
            <PopoverTrigger
              trigger="hover"
              controller={card}
              payload={person}
              href={`#${person.handle}`}
            >
              {person.handle}
            </PopoverTrigger>
          </li>
        ))}
      </ul>
      <Popover trigger="hover" controller={card}>
        <PopoverContent<Person>>
          {(state) => (
            <PopoverHeader>
              <PopoverTitle className="text-sm">{state.payload?.name}</PopoverTitle>
              <PopoverDescription>{state.payload?.bio}</PopoverDescription>
            </PopoverHeader>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
