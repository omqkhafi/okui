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
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulDoublePressExample() {
  const [scroll] = useState(createScrollAreaController);
  const [rows, setRows] = useState<Row[]>([]);
  // A tinted row takes its own color back after two seconds.
  useEffect(() => {
    if (!rows.some((row) => row.added)) return;
    const timer = setTimeout(
      () => setRows((list) => list.map((row) => ({ ...row, added: false }))),
      2000,
    );
    return () => clearTimeout(timer);
  }, [rows]);

  async function order() {
    await wait(1500);
    setRows((list) => [
      { id: list.length, text: `Order ${1001 + list.length}`, added: true },
      ...list,
    ]);
    scroll.scrollToStart({ behavior: "smooth" });
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          Orders placed: <span className="tabular-nums">{rows.length}</span>
        </CardTitle>
        <CardDescription>Press twice in a row: one order is placed.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea label="Orders" controller={scroll} className="h-28">
          <ul aria-live="polite" className="flex flex-col gap-2">
            {rows.map((row) => (
              <li key={row.id} className={`${ROW} ${row.added ? "bg-success/15" : "bg-muted/50"}`}>
                <span>{row.text}</span>
                {row.added ? <span className="font-medium text-success">Added</span> : null}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
      <CardFooter className="justify-end">
        <Button loadingText="Placing the order" onClick={order}>
          Place order
        </Button>
      </CardFooter>
    </Card>
  );
}
