"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/okui/prompt-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// With `submitOn="mod-enter"` Enter makes a line and Cmd or Ctrl+Enter sends: for long messages.
export default function PromptInputModEnterExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Long messages</CardTitle>
        <CardDescription>Enter writes a new line. Cmd or Ctrl+Enter sends.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <PromptInput
          submitOn="mod-enter"
          onSubmit={(text) => outcome({ lines: text.split("\n").length })} // @outcome
        >
          <PromptInputTextarea placeholder="Write at length" />
          <PromptInputFooter>
            <span />
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </CardContent>
    </Card>
  );
}
