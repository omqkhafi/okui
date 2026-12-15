"use client";

import { useEffect, useRef, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Suggestion, Suggestions } from "@/components/okui/suggestions";

const PROMPTS = [
  "Summarize this file",
  "Find the bug in my last commit",
  "Explain how the cache works",
  "Write tests for the parser",
  "Suggest a better name for this function",
  "Review the pull request",
];

// The group is off for as long as `disabled` is true.
export default function SuggestionsDisabledExample() {
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function pick() {
    setBusy(true);
    timer.current = setTimeout(() => setBusy(false), 2000);
  }
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>While it answers</CardTitle>
        <CardDescription>
          `disabled` turns the whole group off, such as while a reply is being written.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Suggestions disabled={busy} onSelect={pick}>
          {PROMPTS.map((prompt) => (
            <Suggestion key={prompt} suggestion={prompt} />
          ))}
        </Suggestions>
        <p className="h-5 text-sm text-muted-foreground" aria-live="polite">
          {busy ? "Answering…" : ""}
        </p>
      </CardContent>
    </Card>
  );
}
