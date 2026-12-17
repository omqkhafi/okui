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
import { Confirmation } from "@/components/okui/confirmation";
import { Tool } from "@/components/okui/tool";

type Answer = "asking" | "approved" | "denied";

// السؤال ليس خطوة يجريها الوكيل، فمكانه المحادثة. حين يجيب الشخص اضبط `state` ونفّذ الجواب: هنا يعمل Tool أو يظهر مرفوضًا.
export default function ConfirmationOverviewExample() {
  const [answer, setAnswer] = useState<Answer>("asking");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>اسأل قبل أن يعمل</CardTitle>
        <CardDescription>
          يريد النموذج حذف ملفات. اسمح به أو ارفضه: يصير السؤال سطرًا، ويكون الاستدعاء Tool.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Confirmation
          variant="bare"
          name="delete_files"
          state={answer === "asking" ? "requested" : answer}
          title="حذف 14 ملفًا من المشروع؟"
          description="يحذف 14 ملفًا من مجلد البناء. ولا يمكن التراجع عن ذلك."
          destructive
          onApprove={() => setAnswer("approved")}
          onDeny={() => setAnswer("denied")}
        />
        {answer === "approved" ? (
          <Tool
            name="delete_files"
            state="done"
            description="0.2 s"
            input={{ path: "dist/", files: 14 }}
          />
        ) : null}
        {answer === "denied" ? <Tool name="delete_files" state="denied" /> : null}
      </CardContent>
      {answer !== "asking" ? (
        <CardFooter>
          <Button variant="ghost" size="sm" onClick={() => setAnswer("asking")}>
            اسأل مجددًا
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
