"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Question, type QuestionAnswer } from "@/components/okui/question";

// With no `options` there is only a field. A new question is a new `key`, so it starts empty.
export default function QuestionFreeExample() {
  const [answer, setAnswer] = useState<QuestionAnswer>();
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>In their own words</CardTitle>
        <CardDescription>
          With no `options` the person writes the answer. Ctrl or Cmd with Enter sends it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Question
          variant="bare"
          title="What should the migration file be called?"
          state={answer ? "answered" : "asking"}
          answer={answer}
          onSubmit={setAnswer}
        />
      </CardContent>
    </Card>
  );
}
