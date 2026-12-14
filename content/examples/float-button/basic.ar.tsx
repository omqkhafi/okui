"use client";

import { useEffect, useState } from "react";

import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { AddIcon } from "@/lib/okui/icons/add";

const NOTES = ["قائمة السفر", "ملاحظات الاجتماع", "كتب للقراءة", "قائمة المشتريات"];

export default function ButtonFloatBasicExample() {
  const [scroll] = useState(createScrollAreaController);
  const [notes, setNotes] = useState(() => NOTES.map((text, id) => ({ id, text })));
  // The row just added: it is tinted, then settles back.
  const [fresh, setFresh] = useState<number>();

  useEffect(() => {
    if (fresh === undefined) return;
    const timer = setTimeout(() => setFresh(undefined), 1600);
    return () => clearTimeout(timer);
  }, [fresh]);

  const add = () => {
    const id = notes.length;
    setNotes([{ id, text: `ملاحظة جديدة ${id - NOTES.length + 1}` }, ...notes]);
    setFresh(id);
    scroll.scrollToStart({ behavior: "smooth" });
  };

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <ScrollArea label="أحدث الملاحظات" controller={scroll} className="h-full">
        <ul className="flex flex-col gap-2 p-4 pb-20 text-sm">
          {notes.map((note) => (
            <li
              key={note.id}
              className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 transition-colors duration-700 motion-reduce:transition-none ${note.id === fresh ? "bg-success/15" : "bg-muted/50"}`}
            >
              {note.text}
              {note.id === fresh ? <span className="font-medium text-success">أُضيفت</span> : null}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <FloatButton anchor="container" aria-label="ملاحظة جديدة" onClick={add}>
        <Icon icon={AddIcon} />
      </FloatButton>
    </div>
  );
}
