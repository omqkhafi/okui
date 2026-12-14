"use client";

import { useEffect, useState } from "react";

import { FloatButton, type FloatButtonAction } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { AddIcon } from "@/lib/okui/icons/add";
import { ImageIcon } from "@/lib/okui/icons/image";
import { MicIcon } from "@/lib/okui/icons/mic";
import { StickyNoteIcon } from "@/lib/okui/icons/sticky-note";

const NOTES = [
  "Trip checklist",
  "Meeting notes",
  "Books to read",
  "Grocery list",
  "Workout plan",
  "Project ideas",
  "Movie night",
];
const ACTIONS: FloatButtonAction[] = [
  { value: "note", label: "Note", icon: StickyNoteIcon },
  { value: "photo", label: "Photo", icon: ImageIcon },
  { value: "voice", label: "Voice memo", icon: MicIcon },
];

// With `items` the button is a speed dial. `onAction` gets the value of the pressed one.
export default function ButtonFloatOverviewExample() {
  const [scroll] = useState(createScrollAreaController);
  const [notes, setNotes] = useState(() => NOTES.map((text, id) => ({ id, text })));
  // The row just added: it is tinted, then settles back.
  const [fresh, setFresh] = useState<number>();

  useEffect(() => {
    if (fresh === undefined) return;
    const timer = setTimeout(() => setFresh(undefined), 1600);
    return () => clearTimeout(timer);
  }, [fresh]);

  const add = (value: string) => {
    const action = ACTIONS.find((item) => item.value === value);
    if (!action) return;
    const id = notes.length;
    setNotes([{ id, text: action.label }, ...notes]);
    setFresh(id);
    scroll.scrollToStart({ behavior: "smooth" });
  };

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <ScrollArea label="Your notes" controller={scroll} className="h-full">
        <ul className="flex flex-col gap-2 p-4 pb-20 text-sm">
          {notes.map((note) => (
            <li
              key={note.id}
              className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 transition-colors duration-700 motion-reduce:transition-none ${note.id === fresh ? "bg-success/15" : "bg-muted/50"}`}
            >
              {note.text}
              {note.id === fresh ? <span className="font-medium text-success">Added</span> : null}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <FloatButton anchor="container" aria-label="Create" items={ACTIONS} onAction={add}>
        <Icon icon={AddIcon} />
      </FloatButton>
    </div>
  );
}
