"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Input } from "@/components/okui/input";
import { Suggestion, Suggestions } from "@/components/okui/suggestions";

const PROMPTS = [
  "Summarize this file",
  "Find the bug in my last commit",
  "Explain how the cache works",
  "Write tests for the parser",
  "Suggest a better name for this function",
  "Review the pull request",
];

// The text of the button is the message. `onSelect` receives it; sending it is yours.
export default function SuggestionsOverviewExample() {
  const [text, setText] = useState("");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Under the prompt box</CardTitle>
        <CardDescription>
          Press a suggestion to put it in the box. The row scrolls sideways, with a fade where it
          continues.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-3">
        <Suggestions onSelect={setText}>
          {PROMPTS.map((prompt) => (
            <Suggestion key={prompt} suggestion={prompt} />
          ))}
        </Suggestions>
        <Input
          aria-label="Ask anything"
          placeholder="Ask anything"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </CardContent>
    </Card>
  );
}
