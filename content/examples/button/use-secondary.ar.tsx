"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { ShareIcon } from "@/lib/okui/icons/share";

type Row = { id: number; text: string; added: boolean };
const ROW =
  "flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none";

export default function ButtonUseSecondaryExample() {
  const [scroll] = useState(createScrollAreaController);
  const [rows, setRows] = useState<Row[]>([{ id: 0, text: "أُنشئ التقرير", added: false }]);
  // يعود الصف الملوّن إلى لونه بعد ثانيتين.
  useEffect(() => {
    if (!rows.some((row) => row.added)) return;
    const timer = setTimeout(
      () => setRows((list) => list.map((row) => ({ ...row, added: false }))),
      2000,
    );
    return () => clearTimeout(timer);
  }, [rows]);

  function log(text: string) {
    setRows((list) => [{ id: list.length, text, added: true }, ...list]);
    scroll.scrollToStart({ behavior: "smooth" });
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>تقرير الربع الثالث</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea label="النشاط" controller={scroll} className="h-32">
          <ul aria-live="polite" className="flex flex-col gap-2">
            {rows.map((row) => (
              <li key={row.id} className={`${ROW} ${row.added ? "bg-success/15" : "bg-muted/50"}`}>
                <span>{row.text}</span>
                {row.added ? <span className="font-medium text-success">أُضيف</span> : null}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="secondary" onClick={() => log("صُدّر بصيغة CSV")}>
          <Icon icon={DownloadIcon} data-icon="inline-start" />
          تصدير
        </Button>
        <Button variant="secondary" onClick={() => log("شورك مع الفريق")}>
          <Icon icon={ShareIcon} data-icon="inline-start" />
          مشاركة
        </Button>
      </CardFooter>
    </Card>
  );
}
