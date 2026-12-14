"use client";

import { useEffect, useState } from "react";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Card, CardContent, CardFooter } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { Textarea } from "@/components/okui/textarea";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextStrikethroughIcon } from "@/lib/okui/icons/text-strikethrough";

type Row = { id: number; text: string; added: boolean };
const ROW =
  "flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none";
const MARKS = [
  { name: "Bold", icon: TextBoldIcon, add: "**bold**" },
  { name: "Italic", icon: TextItalicIcon, add: "_italic_" },
  { name: "Strikethrough", icon: TextStrikethroughIcon, add: "~~removed~~" },
];

export default function ButtonIconToolbarExample() {
  const [scroll] = useState(createScrollAreaController);
  const [rows, setRows] = useState<Row[]>([]);
  const [draft, setDraft] = useState("");
  // A tinted row takes its own color back after two seconds.
  useEffect(() => {
    if (!rows.some((row) => row.added)) return;
    const timer = setTimeout(
      () => setRows((list) => list.map((row) => ({ ...row, added: false }))),
      2000,
    );
    return () => clearTimeout(timer);
  }, [rows]);

  function post() {
    setRows((list) => [...list, { id: list.length, text: draft, added: true }]);
    setDraft("");
    requestAnimationFrame(() => scroll.scrollToEnd({ behavior: "smooth" }));
  }

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="flex flex-col gap-3">
        {rows.length ? (
          <ScrollArea label="Comments" controller={scroll} className="max-h-28">
            <ul aria-live="polite" className="flex flex-col gap-2">
              {rows.map((row) => (
                <li
                  key={row.id}
                  className={`${ROW} ${row.added ? "bg-success/15" : "bg-muted/50"}`}
                >
                  <span>{row.text}</span>
                  {row.added ? <span className="font-medium text-success">Added</span> : null}
                </li>
              ))}
            </ul>
          </ScrollArea>
        ) : null}
        <Textarea
          className="w-full"
          aria-label="Comment"
          placeholder="Write a comment"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <ButtonGroup aria-label="Text style">
          {MARKS.map((mark) => (
            <Button
              key={mark.name}
              size="icon-sm"
              variant="ghost"
              aria-label={mark.name}
              onClick={() => setDraft((text) => (text ? `${text} ${mark.add}` : mark.add))}
            >
              <Icon icon={mark.icon} />
            </Button>
          ))}
        </ButtonGroup>
        <Button size="sm" disabled={!draft} focusableWhenDisabled onClick={post}>
          Post
        </Button>
      </CardFooter>
    </Card>
  );
}
