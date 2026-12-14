"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";
import { ScrollArea } from "@/components/okui/scroll-area";

// Confirm starts a countdown instead of running the action. Cancel or Escape stops it, and Confirm
// runs it at once. `countdown` is true for three seconds, or a number of seconds.
export default function ConfirmButtonCountdownExample() {
  const [sent, setSent] = useState<number[]>([1]);
  const [fresh, setFresh] = useState<number>();

  const send = () => {
    const id = sent.length + 1;
    setSent([id, ...sent]);
    setFresh(id);
    setTimeout(() => setFresh((current) => (current === id ? undefined : current)), 2000);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>التقارير المرسلة</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea label="التقارير المرسلة" className="h-36">
          <ul className="flex flex-col gap-2 text-sm">
            {sent.map((id) => (
              <li
                key={id}
                className="relative flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 starting:opacity-0 transition-opacity duration-700 motion-reduce:transition-none bg-muted/50"
              >
                {fresh === id ? <Beam once tone="success" /> : null}
                تقرير {id}
                {fresh === id ? <span className="font-medium text-success">أُرسل</span> : null}
              </li>
            ))}
          </ul>
        </ScrollArea>
        <p role="status" className="sr-only">
          {fresh ? `أُرسل: تقرير ${fresh}` : ""}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <ConfirmButton
          label="إرسال التقرير"
          prompt="إرسال التقرير؟"
          confirmLabel="إرسال"
          countdownLabel="الإرسال خلال"
          countdown={5}
          timeoutProgress
          doneLabel="أُرسل"
          onConfirm={send}
        />
      </CardFooter>
    </Card>
  );
}
