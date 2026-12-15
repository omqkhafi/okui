"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/okui/prompt-input";

const COMMANDS = [
  {
    value: "review",
    label: "review",
  },
  {
    value: "test",
    label: "test",
  },
  { value: "explain", label: "explain" },
  { value: "clear", label: "clear" },
];

const FILES = [
  { value: "src/auth/session.ts", label: "src/auth/session.ts" },
  { value: "src/auth/token.ts", label: "src/auth/token.ts" },
  { value: "package.json", label: "package.json" },
  { value: "README.md", label: "README.md" },
];

// `triggers` opens a list at the caret: `/` at the start for commands, `@` anywhere for files.
export default function PromptInputTriggersExample() {
  const [note, setNote] = useState("");

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Commands and files</CardTitle>
        <CardDescription>
          Type / for a ready command, or @ to point at a file. The list opens at the caret, and
          Enter chooses from it instead of sending while it is open.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <PromptInput onSubmit={(text) => setNote(`Sent: ${text}`)}>
          <PromptInputTextarea
            placeholder="Write a message, or / for commands, or @ for a file"
            triggers={[
              { char: "/", boundary: "start", type: "command", items: COMMANDS },
              { char: "@", items: FILES },
            ]}
          />
          <PromptInputFooter>
            <span className="text-xs text-muted-foreground">/ · @</span>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {note}
        </p>
      </CardContent>
    </Card>
  );
}
