"use client";

import { useRef, useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const KEYS = ["الإنتاج", "التجريبي (يفشل مرة)"];

// `onConfirm` returns a promise: the control shows that it works, ignores a second press, and shows
// the result. A rejection shows the error with Retry, which runs the same handler again.
export default function ConfirmButtonAsyncExample() {
  const attempts = useRef(0);
  const [tails, setTails] = useState(["4f2a", "91cd"]);
  const [fresh, setFresh] = useState<number>();
  const [status, setStatus] = useState("");

  const rotate = async (index: number) => {
    await wait(1200);
    // The second key fails every other time, so the error face can be tried.
    if (index === 1 && ++attempts.current % 2 === 1) throw new Error("Network");
    const tail = Math.random().toString(16).slice(2, 6);
    setTails((list) => list.map((old, i) => (i === index ? tail : old)));
    setFresh(index);
    setStatus(`مفتاح جديد: ${KEYS[index]}`);
    setTimeout(() => setFresh((current) => (current === index ? undefined : current)), 2000);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>مفاتيح API</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {KEYS.map((key, index) => (
          <div
            key={key}
            className="relative flex items-center justify-between gap-3 rounded-(--ok-radius-control) py-1.5 ps-3 pe-1.5 bg-muted/50"
          >
            {fresh === index ? <Beam key={tails[index]} once tone="warning" /> : null}
            <span className="flex min-w-0 flex-col">
              <span>{key}</span>
              <span className="text-xs text-muted-foreground">
                <code dir="ltr">sk_…{tails[index]}</code>
                {fresh === index ? (
                  <span className="ms-2 font-medium text-warning">مفتاح جديد</span>
                ) : null}
              </span>
            </span>
            <ConfirmButton
              size="sm"
              variant="ghost"
              tone="destructive"
              label="تدوير"
              prompt="ندوّره؟"
              confirmLabel="تدوير"
              pendingLabel="جارٍ التدوير…"
              doneLabel="تم التدوير"
              errorLabel="تعذّر التدوير"
              onConfirm={() => rotate(index)}
            />
          </div>
        ))}
        <p role="status" className="sr-only">
          {status}
        </p>
      </CardContent>
    </Card>
  );
}
