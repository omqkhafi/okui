"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { DownloadIcon } from "@/lib/okui/icons/download";

type Row = { id: number; text: string; added: boolean };
const ROW =
  "flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none";
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonPendingExample() {
  const [scroll] = useState(createScrollAreaController);
  const [rows, setRows] = useState<Row[]>([{ id: 0, text: "invoice-0100.pdf", added: false }]);
  // A tinted row takes its own color back after two seconds.
  useEffect(() => {
    if (!rows.some((row) => row.added)) return;
    const timer = setTimeout(
      () => setRows((list) => list.map((row) => ({ ...row, added: false }))),
      2000,
    );
    return () => clearTimeout(timer);
  }, [rows]);

  async function download(file: string) {
    await wait(2000);
    setRows((list) => [
      { id: list.length, text: `${file}-${list.length}.pdf`, added: true },
      ...list,
    ]);
    scroll.scrollToStart({ behavior: "smooth" });
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Downloads</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea label="Downloads" controller={scroll} className="h-32">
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
      <CardFooter className="flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={() => download("report")}>
          <Icon icon={DownloadIcon} data-icon="inline-start" />
          Export report
        </Button>
        <Button loadingText="Preparing the file" onClick={() => download("invoice")}>
          Download invoice
        </Button>
      </CardFooter>
    </Card>
  );
}
