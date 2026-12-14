"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { SlideButton } from "@/components/okui/slide-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Paying is worth a gesture no stray click can make. The invoice answers in place, and Start
// over opens from nothing, so the track beside it shrinks smoothly.
export default function SlideButtonOverviewArExample() {
  const [paid, setPaid] = useState(false);
  const [round, setRound] = useState(0);

  const pay = async () => {
    await wait(1200);
    setPaid(true);
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>الفاتورة 1042</CardTitle>
        <CardDescription>أعمال التصميم لشهر سبتمبر.</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="status"
          className="relative flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm bg-muted/50"
        >
          {paid ? <Beam once tone="success" /> : null}
          <span>2,400 ر.س</span>
          <span className={paid ? "font-medium text-success" : "text-muted-foreground"}>
            {paid ? "مدفوعة" : "مستحقة اليوم"}
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <SlideButton
          key={round}
          label="اسحب للدفع"
          successText="مدفوعة"
          resetAfter={0}
          onConfirm={pay}
        />
        <div
          inert={!paid}
          className={`grid shrink-0 transition-[grid-template-columns,opacity] duration-300 motion-reduce:transition-none ${paid ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0"}`}
        >
          <div className="min-w-0 overflow-hidden">
            <Button
              variant="ghost"
              className="ms-2"
              onClick={() => {
                setPaid(false);
                setRound(round + 1);
              }}
            >
              ابدأ من جديد
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
