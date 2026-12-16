"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Question, type QuestionAnswer, type QuestionOption } from "@/components/okui/question";

const OPTIONS: QuestionOption[] = [
  {
    value: "merge",
    label: "ادمج الآن",
    description: "يشغّل الترحيل على قاعدة البيانات المشتركة.",
    risk: "high",
  },
  {
    value: "pr",
    label: "افتح طلب دمج",
    description: "ينتظر مراجعة قبل أن يعمل شيء.",
    risk: "low",
    recommended: true,
  },
  { value: "later", label: "ليس بعد", description: "يُبقي الفرع ويتوقف هنا." },
];

// `instant` makes a press the answer. `risk` and `recommended` are written beside each choice, and
// `onUndo` with `undoSeconds` adds Undo to the line that keeps the answer.
export default function QuestionDecideExample() {
  const [answer, setAnswer] = useState<QuestionAnswer | null>(null);
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>قرار</CardTitle>
        <CardDescription>
          اضغط زرًّا أو رقمه. تنطوي الإجابة في سطر يحفظ ما اخترتَ وخطره، ويبقى التراجع عشر ثوانٍ.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Question
          variant="bare"
          instant
          title="هل أدمج الترحيل في main؟"
          description="تتغير 12 ملفًا ويأخذ جدول المستخدمين عمودًا جديدًا."
          options={OPTIONS}
          state={answer ? "answered" : "asking"}
          answer={answer ?? undefined}
          onSubmit={setAnswer}
          undoSeconds={10}
          onUndo={() => setAnswer(null)}
        />
      </CardContent>
      {answer ? (
        <CardFooter>
          <Button variant="ghost" size="sm" agentConfirm={false} onClick={() => setAnswer(null)}>
            اسأل من جديد
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
