"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";

type Row = { id: number; text: string; added: boolean };
const ROW =
  "flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none";

export default function ButtonUseGhostExample() {
  const [scroll] = useState(createScrollAreaController);
  const [rows, setRows] = useState<Row[]>([]);
  const [helpful, setHelpful] = useState(false);
  // يعود الصف الملوّن إلى لونه بعد ثانيتين.
  useEffect(() => {
    if (!rows.some((row) => row.added)) return;
    const timer = setTimeout(
      () => setRows((list) => list.map((row) => ({ ...row, added: false }))),
      2000,
    );
    return () => clearTimeout(timer);
  }, [rows]);

  function reply() {
    setRows((list) => [...list, { id: list.length, text: "شكرًا، هذا مفيد.", added: true }]);
    requestAnimationFrame(() => scroll.scrollToEnd({ behavior: "smooth" }));
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>هدى سالم</CardTitle>
        <CardDescription>التصدير الجديد يحافظ على ترتيب الأعمدة.</CardDescription>
      </CardHeader>
      {rows.length ? (
        <CardContent>
          <ScrollArea label="الردود" controller={scroll} className="max-h-32">
            <ul aria-live="polite" className="flex flex-col gap-2">
              {rows.map((row) => (
                <li
                  key={row.id}
                  className={`${ROW} ${row.added ? "bg-success/15" : "bg-muted/50"}`}
                >
                  <span>{row.text}</span>
                  {row.added ? <span className="font-medium text-success">أُضيف</span> : null}
                </li>
              ))}
            </ul>
          </ScrollArea>
        </CardContent>
      ) : null}
      <CardFooter className="gap-1">
        <Button variant="ghost" size="sm" onClick={() => setHelpful((value) => !value)}>
          {helpful ? "عُلّم مفيدًا" : "مفيد"} · <span className="tabular-nums">{helpful ? 4 : 3}</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={reply}>
          رد
        </Button>
      </CardFooter>
    </Card>
  );
}
