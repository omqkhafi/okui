"use client";

import { useState } from "react";

import { CodeBlock } from "@/components/okui/code-block";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

const COMMANDS = {
  bun: "bunx --bun shadcn@latest add @okui/code-block",
  npm: "npx shadcn@latest add @okui/code-block",
  pnpm: "pnpm dlx shadcn@latest add @okui/code-block",
} as const;

export default function CodeBlockTabsExample() {
  const [manager, setManager] = useState<keyof typeof COMMANDS>("bun");
  return (
    <CodeBlock
      code={COMMANDS[manager]}
      language="bash"
      variant="soft"
      wrap
      className="w-lg max-w-full"
      header={
        <Segmented
          aria-label="Package manager"
          variant="soft"
          size="sm"
          value={manager}
          onValueChange={(value) => setManager(value as keyof typeof COMMANDS)}
        >
          {Object.keys(COMMANDS).map((name) => (
            <SegmentedItem key={name} value={name}>
              {name}
            </SegmentedItem>
          ))}
        </Segmented>
      }
    />
  );
}
