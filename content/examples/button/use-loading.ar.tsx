"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Input } from "@/components/okui/input";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";

type Row = { id: number; text: string; added: boolean };
const ROW =
  "flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none";
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseLoadingExample() {
  const [scroll] = useState(createScrollAreaController);
  const [rows, setRows] = useState<Row[]>([{ id: 0, text: "الملفات جاهزة.", added: false }]);
  const [draft, setDraft] = useState("سأراجعها اليوم.");
  // The first press fails, the next one works.
  const sends = useRef(0);
  // يعود الصف الملوّن إلى لونه بعد ثانيتين.
  useEffect(() => {
    if (!rows.some((row) => row.added)) return;
    const timer = setTimeout(
      () => setRows((list) => list.map((row) => ({ ...row, added: false }))),
      2000,
    );
    return () => clearTimeout(timer);
  }, [rows]);

  async function send() {
    sends.current += 1;
    await wait(1200);
    if (sends.current % 2 === 1) throw new Error("offline");
    setRows((list) => [
      ...list,
      { id: list.length, text: draft || "سأراجعها اليوم.", added: true },
    ]);
    setDraft("");
    requestAnimationFrame(() => scroll.scrollToEnd({ behavior: "smooth" }));
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>فريق التصميم</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ScrollArea label="الرسائل" controller={scroll} className="h-32">
          <ul aria-live="polite" className="flex flex-col gap-2">
            {rows.map((row) => (
              <li key={row.id} className={`${ROW} ${row.added ? "bg-success/15" : "bg-muted/50"}`}>
                <span>{row.text}</span>
                {row.added ? <span className="font-medium text-success">أُضيف</span> : null}
              </li>
            ))}
          </ul>
        </ScrollArea>
        <Input
          className="w-full"
          aria-label="رسالة"
          placeholder="رسالة"
          value={draft}
          onValueChange={(value) => setDraft(value)}
        />
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          loadingText="جارٍ الإرسال"
          successText="أُرسلت"
          errorText="لم تُرسل، أعد المحاولة"
          onClick={send}
        >
          إرسال الرسالة
        </Button>
      </CardFooter>
    </Card>
  );
}
