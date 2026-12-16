"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Question, type QuestionAnswer, type QuestionOption } from "@/components/okui/question";

const OPTIONS: QuestionOption[] = [
  { value: "types", label: "Type check" },
  { value: "lint", label: "Lint" },
  { value: "test", label: "Unit tests" },
  { value: "build", label: "Production build" },
];

// `multiple` lists the values picked, in the order of the options. `onSkip` adds a Skip button.
export default function QuestionMultipleExample() {
  const [result, setResult] = useState<"asking" | "answered" | "skipped">("asking");
  const [answer, setAnswer] = useState<QuestionAnswer>();
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Several choices</CardTitle>
        <CardDescription>
          `multiple` turns the choices into checkboxes, and the answer holds each picked value.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Question
          variant="bare"
          title="Which checks should I run before I commit?"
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
