"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { UndoToaster, useUndoToast } from "@/components/okui/undo-toast";

type Thread = { id: string; from: string; subject: string };

const THREADS: Thread[] = [
  { id: "1", from: "إيمان الكعبي", subject: "تأجيل مراجعة الهوية إلى الخميس" },
  { id: "2", from: "دانية الحربي", subject: "فاتورة سبتمبر رقم 2041" },
  { id: "3", from: "صفية الراشد", subject: "تأكيد حجز غرف الاجتماع" },
  { id: "4", from: "مروان العمري", subject: "ملاحظات مراجعة صفحة الدفع" },
  { id: "5", from: "أوليفيا بينيت", subject: "الاتفاقية الموقعة مرفقة" },
];

// Remove several in a row and one toast follows them all: the count grows, the time refills, and
// kinds that differ read "1 archived and 2 deleted". Undo takes back the whole batch.
export default function UndoToastBatchExample() {
  const [threads, setThreads] = React.useState(THREADS);
  const undo = useUndoToast<Thread>({
    onCommit: (entries) => {
      const gone = new Set(entries.map((entry) => entry.key));
      setThreads((current) => current.filter((thread) => !gone.has(thread.id)));
    },
  });
  const visible = threads.filter((thread) => !undo.isPending(thread.id));

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {visible.length === 0 ? (
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() => setThreads(THREADS)}
        >
          ملء البريد من جديد
        </Button>
      ) : (
        visible.map((thread) => (
          <div
            key={thread.id}
            className="flex items-center justify-between gap-3 rounded-(--ok-radius-surface) border border-border px-3 py-2 text-sm"
          >
            <span className="min-w-0">
              <span className="block truncate font-medium">{thread.from}</span>
              <span className="block truncate text-muted-foreground">{thread.subject}</span>
            </span>
            <span className="flex shrink-0 gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => undo.push({ key: thread.id, item: thread, kind: "archive" })}
              >
                أرشفة
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => undo.push({ key: thread.id, item: thread, kind: "delete" })}
              >
                حذف
              </Button>
            </span>
          </div>
        ))
      )}
      <UndoToaster
        controller={undo}
        noun={(n) =>
          n === 1 ? "محادثة واحدة" : n === 2 ? "محادثتان" : n <= 10 ? `${n} محادثات` : `${n} محادثة`
        }
      />
    </div>
  );
}
