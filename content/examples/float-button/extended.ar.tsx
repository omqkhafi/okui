"use client";

import { useEffect, useRef, useState } from "react";

import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { useFloatCollapse } from "@/hooks/okui/use-float-scroll";
import { RefreshIcon } from "@/lib/okui/icons/refresh";

type Change = "added" | "edited" | "removed";
type Note = { id: number; text: string; version: number; change?: Change };

// A change has a tint and a word: color is never the only sign.
const CHANGE: Record<Change, { word: string; row: string; tone: string }> = {
  added: { word: "أُضيفت", row: "bg-success/15", tone: "text-success" },
  edited: { word: "عُدّلت", row: "bg-warning/15", tone: "text-warning" },
  removed: { word: "حُذفت", row: "bg-destructive/15", tone: "text-destructive" },
};

const NOTES = [
  "قائمة السفر",
  "ملاحظات الاجتماع",
  "كتب للقراءة",
  "قائمة المشتريات",
  "خطة التمرين",
  "أفكار المشروع",
  "سهرة أفلام",
];
const INCOMING = ["قائمة الحقيبة", "أفكار الهدايا", "ملاحظات المكالمة", "وصفة الشوربة"];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Removed rows leave, and the rest lose their tint.
const settle = (list: Note[]) =>
  list
    .filter((note) => note.change !== "removed")
    .map(({ id, text, version }): Note => ({ id, text, version }));

export default function ButtonFloatExtendedExample() {
  const [scroll] = useState(createScrollAreaController);
  const [notes, setNotes] = useState<Note[]>(() =>
    NOTES.map((text, id) => ({ id, text, version: 1 })),
  );
  const [summary, setSummary] = useState("");
  const next = useRef(NOTES.length);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Scrolling down folds the button to its icon, scrolling up brings the label back.
  const scroller = useRef<HTMLDivElement>(null);
  const collapsed = useFloatCollapse(scroller);

  const sync = async () => {
    await wait(900);
    const id = next.current++;
    setNotes((list) => {
      const rest = settle(list).map((note, index, all): Note => {
        if (index === 1) return { ...note, version: note.version + 1, change: "edited" };
        if (index === all.length - 1) return { ...note, change: "removed" };
        return note;
      });
      const text = INCOMING[id % INCOMING.length]!;
      return [{ id, text, version: 1, change: "added" }, ...rest];
    });
    setSummary("تمت المزامنة: أُضيفت ملاحظة، وعُدّلت واحدة، وحُذفت واحدة.");
    scroll.scrollToStart({ behavior: "smooth" });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotes(settle), 2000);
  };

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <ScrollArea
        label="الملاحظات المتزامنة"
        controller={scroll}
        viewportRef={scroller}
        className="h-full"
      >
        <ul className="flex flex-col gap-2 p-4 pb-20 text-sm">
          {notes.map((note) => {
            const change = note.change ? CHANGE[note.change] : undefined;
            return (
              <li
                key={note.id}
                className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 transition-[background-color,opacity] duration-700 motion-reduce:transition-none starting:opacity-0 ${change?.row ?? "bg-muted/50"}`}
              >
                <span className={note.change === "removed" ? "line-through" : undefined}>
                  {note.version > 1 ? `${note.text} · v${note.version}` : note.text}
                </span>
                {change ? (
                  <span className={`font-medium ${change.tone}`}>{change.word}</span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </ScrollArea>
      <p role="status" className="sr-only">
        {summary}
      </p>
      <FloatButton
        anchor="container"
        size="xl"
        collapsed={collapsed}
        loadingText="جارٍ المزامنة"
        successText="تمت المزامنة"
        errorText="أعد المحاولة"
        onClick={sync}
      >
        <Icon icon={RefreshIcon} data-icon="inline-start" />
        مزامنة
      </FloatButton>
    </div>
  );
}
