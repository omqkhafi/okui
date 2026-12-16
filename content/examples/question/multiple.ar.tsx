"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Question, type QuestionAnswer, type QuestionOption } from "@/components/okui/question";

const OPTIONS: QuestionOption[] = [
  { value: "types", label: "فحص الأنواع" },
  { value: "lint", label: "فحص الأسلوب" },
  { value: "test", label: "اختبارات الوحدة" },
  { value: "build", label: "بناء الإنتاج" },
];

// يسرد `multiple` القيم المختارة بترتيب الخيارات. ويضيف `onSkip` زر التخطي.
export default function QuestionMultipleExample() {
  const [result, setResult] = useState<"asking" | "answered" | "skipped">("asking");
  const [answer, setAnswer] = useState<QuestionAnswer>();
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>عدة خيارات</CardTitle>
        <CardDescription>
          يحوّل `multiple` الخيارات إلى مربعات اختيار، وتحمل الإجابة كل قيمة اختيرت.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Question
          variant="bare"
          title="أي فحوصات أشغّل قبل الإيداع؟"
          options={OPTIONS}
          multiple
          state={result}
          answer={answer}
          onSubmit={(next) => {
            setAnswer(next);
            setResult("answered");
          }}
          onSkip={() => setResult("skipped")}
        />
      </CardContent>
    </Card>
  );
}
