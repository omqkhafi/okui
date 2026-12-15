"use client";

import { useState } from "react";

import { Code } from "@/components/okui/code";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

const COMMANDS = {
  bun: "bunx --bun shadcn@latest add @okui/code",
  npm: "npx shadcn@latest add @okui/code",
  pnpm: "pnpm dlx shadcn@latest add @okui/code",
} as const;

export default function CodeTabsExample() {
  const [manager, setManager] = useState<keyof typeof COMMANDS>("bun");
  return (
    <Code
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
