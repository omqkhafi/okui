"use client";

import { useState } from "react";

import { Alert, AlertDescription, AlertTitle, type AlertTone } from "@/components/okui/alert";
import { Button } from "@/components/okui/button";

const STEPS = [
  { tone: "info", title: "بدأ الاستيراد", text: "نقرأ ملفك الآن." },
  { tone: "warning", title: "الاستيراد بطيء", text: "الملف كبير، فقد يستغرق الأمر بضع دقائق." },
  { tone: "success", title: "اكتمل الاستيراد", text: "أُضيف 1٬204 صفًّا." },
  { tone: "destructive", title: "فشل الاستيراد", text: "الصف 87 بلا عنوان بريد إلكتروني." },
] as const satisfies readonly { tone: AlertTone; title: string; text: string }[];

// One alert stays mounted and its tone, title and text change with the state of the task. The
// colors move over 200 ms, and the live region says the new text once.
export default function AlertContextStatusExample() {
  const [step, setStep] = useState(0);
  const current = STEPS[step]!;

  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone={current.tone}>
        <AlertTitle>{current.title}</AlertTitle>
        <AlertDescription>{current.text}</AlertDescription>
      </Alert>
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => setStep((value) => (value + 1) % STEPS.length)}
      >
        الحالة التالية
      </Button>
    </div>
  );
}
