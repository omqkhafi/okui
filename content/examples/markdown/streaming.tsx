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
import { Markdown } from "@/components/okui/markdown";

const REPLY = `To **stream** a reply, pass the text so far and \`streaming\`.

- An open **marker** closes by itself
- A [link](https://example.com/docs) shows its text until the address is there

\`\`\`ts
const reply = await ask(question);
\`\`\`

Nothing flashes: the marks are never drawn.`;

// The text arrives a few characters at a time. While `streaming` is on, the last block is drawn as
// if what is open were closed, and a code block says that it is still being written.
export default function MarkdownStreamingExample() {
  const [length, setLength] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setLength((value) => {
        if (value >= REPLY.length) {
          setRunning(false);
          return value;
        }
        return value + 3;
      });
    }, 40);
    return () => clearInterval(timer);
  }, [running]);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Streaming</CardTitle>
        <CardDescription>Press play and watch the text arrive.</CardDescription>
      </CardHeader>
      <CardContent className="min-h-72">
        <Markdown size="sm" streaming={running}>
          {REPLY.slice(0, length)}
        </Markdown>
      </CardContent>
      <CardFooter>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setLength(0);
            setRunning(true);
          }}
        >
          {length === 0 ? "Play" : "Play again"}
        </Button>
      </CardFooter>
    </Card>
  );
}
