"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/okui/prompt-input";

// With `submitOn="mod-enter"` Enter makes a line and Cmd or Ctrl+Enter sends: for long messages.
export default function PromptInputModEnterExample() {
  const [lines, setLines] = useState(0);
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Long messages</CardTitle>
        <CardDescription>Enter writes a new line. Cmd or Ctrl+Enter sends.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <PromptInput submitOn="mod-enter" onSubmit={(text) => setLines(text.split("\n").length)}>
          <PromptInputTextarea placeholder="Write at length" />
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
