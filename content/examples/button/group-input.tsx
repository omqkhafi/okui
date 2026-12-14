"use client";

import { useState } from "react";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Input } from "@/components/okui/input";
import { ScrollArea } from "@/components/okui/scroll-area";

const NOTES = [
  "Trip checklist",
  "Meeting notes",
  "Books to read",
  "Grocery list",
  "Trip budget",
  "Movie night",
];

export default function ButtonGroupInputExample() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const found = NOTES.filter((note) => note.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md"
      onSubmit={(event) => {
        event.preventDefault();
        setQuery(text);
      }}
    >
      <ButtonGroup aria-label="Search">
        <Input
          fullWidth
          type="search"
          aria-label="Search your notes"
          placeholder="Try: trip"
          value={text}
          onValueChange={setText}
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </ButtonGroup>
      <p role="status" className="text-sm text-muted-foreground">
        {found.length} of {NOTES.length} notes
      </p>
      <ScrollArea label="Notes" className="h-40">
        <ul className="flex flex-col gap-2 text-sm">
          {found.map((note) => (
            <li
              key={note}
              className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
            >
              {note}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </form>
  );
}
