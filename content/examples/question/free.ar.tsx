"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Question, type QuestionAnswer } from "@/components/okui/question";

// بلا `options` لا يوجد إلا حقل. والسؤال الجديد `key` جديد، فيبدأ فارغًا.
export default function QuestionFreeExample() {
  const [answer, setAnswer] = useState<QuestionAnswer>();
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>بكلماته</CardTitle>
        <CardDescription>
          بلا `options` يكتب الشخص الإجابة. وCtrl أو Cmd مع Enter يرسلانها.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Question
          variant="bare"
          title="ماذا أسمّي ملف الترحيل؟"
          state={answer ? "answered" : "asking"}
          answer={answer}
          onSubmit={setAnswer}
        />
      </CardContent>
    </Card>
  );
}
