"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/okui/prompt-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// مع `submitOn="mod-enter"` يكتب Enter سطرًا ويرسل Cmd أو Ctrl+Enter: للرسائل الطويلة.
export default function PromptInputModEnterExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>رسائل طويلة</CardTitle>
        <CardDescription>يكتب Enter سطرًا جديدًا. ويرسل Cmd أو Ctrl+Enter.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <PromptInput
          submitOn="mod-enter"
          onSubmit={(text) => outcome({ lines: text.split("\n").length })} // @outcome
        >
          <PromptInputTextarea placeholder="اكتب باستفاضة" />
          <PromptInputFooter>
            <span />
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </CardContent>
    </Card>
  );
}
