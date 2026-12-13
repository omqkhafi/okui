"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

type Row = { id: string; name: string };

const initial: Row[] = [
  { id: "1", name: "تقرير الربع الثالث.pdf" },
  { id: "2", name: "خارطة الطريق.docx" },
  { id: "3", name: "الميزانية.xlsx" },
];

// Remove at once, offer Undo for a few seconds. The toast does not hold the data: its action puts
// the row back where it was.
export default function ToastContextUndoExample() {
  const toast = useToaster({ duration: 6000 });
  const [rows, setRows] = React.useState(initial);

  function remove(row: Row, index: number) {
    setRows((current) => current.filter((item) => item.id !== row.id));
    toast("أُزيل الملف", {
      description: row.name,
      action: {
        label: "تراجع",
        onAction: () =>
          setRows((current) => [...current.slice(0, index), row, ...current.slice(index)]),
      },
    });
  }

  return (
    <div className="flex max-w-sm flex-col gap-2">
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">لم يبقَ أي ملف.</p>
      ) : (
        rows.map((row, index) => (
          <div
            key={row.id}
            className="flex items-center justify-between gap-3 rounded-(--ok-radius-surface) border border-border px-3 py-2 text-sm"
          >
            {row.name}
            <Button variant="ghost" size="sm" onClick={() => remove(row, index)}>
              إزالة
            </Button>
          </div>
        ))
      )}
      <Toaster toaster={toast} />
    </div>
  );
}
