"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import { CodeBlock } from "@/components/okui/code-block";

const CODE = `import { generateText } from "ai";

export async function summarize(text: string) {
  const { text: ملخص } = await generateText({
    model: "anthropic/claude-sonnet-4.5",
    prompt: "Summarize in one sentence: " + text,
  });
  return ملخص;
}

export async function summarizeAll(items: string[]) {
  return Promise.all(items.map(summarize));
}`;

export default function CodeBlockStreamingExample() {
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
    <div className="flex w-lg max-w-full flex-col items-start gap-3">
      <CodeBlock
        code={CODE.slice(0, length)}
        filename="summarize.ts"
        language="ts"
        lineNumbers
        maxHeight={200}
        status={length < CODE.length ? "streaming" : "complete"}
        className="w-full"
      />
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          setLength(0);
          setRun((value) => value + 1);
        }}
      >
        إعادة التشغيل
      </Button>
    </div>
  );
}
