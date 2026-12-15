"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/okui/prompt-input";

// مع `submitOn="mod-enter"` يكتب Enter سطرًا ويرسل Cmd أو Ctrl+Enter: للرسائل الطويلة.
export default function PromptInputModEnterExample() {
  const [lines, setLines] = useState(0);
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>رسائل طويلة</CardTitle>
        <CardDescription>يكتب Enter سطرًا جديدًا. ويرسل Cmd أو Ctrl+Enter.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <PromptInput submitOn="mod-enter" onSubmit={(text) => setLines(text.split("\n").length)}>
          <PromptInputTextarea placeholder="اكتب باستفاضة" />
          <PromptInputFooter>
            <span />
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {lines > 0 ? `${lines}` : ""}
        </p>
      </CardContent>
    </Card>
  );
}
