"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CODE = `import { generateText } from "ai";

export async function summarize(text: string) {
  const { text: summary } = await generateText({
    model: "anthropic/claude-sonnet-4.5",
    prompt: "Summarize in one sentence: " + text,
  });
  return summary;
}

export async function summarizeAll(items: string[]) {
  return Promise.all(items.map(summarize));
}`;

export default function CodeUseStreamingExample() {
  const [run, setRun] = useState(0);
  const [length, setLength] = useState(0);

  useEffect(() => {
    let typed = 0;
    const timer = setInterval(() => {
      typed = Math.min(typed + 4, CODE.length);
      setLength(typed);
      if (typed === CODE.length) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [run]);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>The assistant's reply</CardTitle>
        <CardDescription>
          The header says Writing, then Ready. The view follows the end until you scroll up.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code
          code={CODE.slice(0, length)}
          filename="summarize.ts"
          language="ts"
          lineNumbers
          maxHeight={200}
          status={length < CODE.length ? "streaming" : "complete"}
        />
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          variant="secondary"
          onClick={() => {
            setLength(0);
            setRun((value) => value + 1);
          }}
        >
          Replay
        </Button>
      </CardFooter>
    </Card>
  );
}
