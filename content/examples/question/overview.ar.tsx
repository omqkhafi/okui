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
  { value: "next", label: "Next.js", description: "عرض من الخادم ومسارات في تطبيق واحد" },
  { value: "vite", label: "Vite", description: "بناء سريع لموقع ثابت" },
  { value: "astro", label: "Astro", description: "محتوى في الغالب وقليل من السكربت" },
];

// تعود الإجابة `{ values, text }`. اجعل `state` قيمة `answered` مع `answer` فتنطوي في سطر.
export default function QuestionOverviewExample() {
  const [answer, setAnswer] = useState<QuestionAnswer | null>(null);
  const [round, setRound] = useState(0);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>قبل أن يبدأ</CardTitle>
        <CardDescription>
          يحتاج النموذج إلى قرار واحد. اختر، أو اكتب إجابتك، ثم أرسلها.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Question
          variant="bare"
          key={round}
          title="أي إطار أستعمل لموقع التوثيق؟"
          description="يحدّد هذا ترتيب المجلدات وأداة البناء."
          options={OPTIONS}
          other
          state={answer ? "answered" : "asking"}
          answer={answer ?? undefined}
          onSubmit={setAnswer}
        />
      </CardContent>
      {answer ? (
        <CardFooter>
          <Button
            variant="ghost"
            size="sm"
            agentConfirm={false}
            onClick={() => {
              setAnswer(null);
              setRound((value) => value + 1);
            }}
          >
            اسأل مرة أخرى
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
