// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { CodeBlock, type CodeBlockProps } from "@/components/okui/code-block";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { useMessages } from "@/hooks/okui/use-messages";
import { SparklesIcon } from "@/lib/okui/icons/sparkles";
import {
  convertNpmCommand,
  PACKAGE_MANAGERS,
  type PackageCommands,
  type PackageManager,
} from "@/lib/okui/package-command";

// An install command with a tab for each package manager. The tab a reader picks is kept in the
// browser, so every command on the site, and the next visit, starts on the manager they use.

type CodeBlockCommandTab = PackageManager | "prompt";

const STORAGE_KEY = "okui-package-manager";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};
const readStored = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeStored = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage that is blocked keeps the choice for this page only.
  }
  for (const listener of listeners) listener();
};
const noStorage = () => null;
const noSubscribe = () => () => {};

type CodeBlockCommandProps = Omit<
  CodeBlockProps,
  "code" | "language" | "header" | "filename" | "prompt" | "onCopy"
> & {
  /** One command in the npm form, such as `npx shadcn@latest add button`. The others are written from it. */
  command?: string;
  /** The command for one manager, in place of the one written from `command`. */
  bun?: string;
  pnpm?: string;
  npm?: string;
  yarn?: string;
  /** Text for an agent to follow, as one more tab: the same step in words. */
  agentPrompt?: string;
  /** The managers to show, in this order. All four by default. */
  managers?: readonly PackageManager[];
  /** The tab shown, when it is yours to say. Left out, the reader's last choice is. */
  value?: CodeBlockCommandTab;
  /** The tab shown until the reader has chosen one. */
  defaultValue?: CodeBlockCommandTab;
  /** Called when the reader picks a tab. */
  onValueChange?: (value: CodeBlockCommandTab) => void;
  /** Where the choice is kept in `localStorage`, or `false` to keep none. */
  storageKey?: string | false;
  /** Called after the command has been copied, with the tab it was on. */
  onCopy?: (command: string, tab: CodeBlockCommandTab) => void;
};

function CodeBlockCommand({
  command,
  bun,
  pnpm,
  npm,
  yarn,
  agentPrompt,
  managers = PACKAGE_MANAGERS,
  value,
  defaultValue,
  onValueChange,
  storageKey = STORAGE_KEY,
  onCopy,
  wrap = false,
  ...props
}: CodeBlockCommandProps) {
  const messages = useMessages();
  const [own, setOwn] = React.useState<CodeBlockCommandTab | undefined>(defaultValue);
  const stored = React.useSyncExternalStore(
    storageKey === false ? noSubscribe : subscribe,
    storageKey === false ? noStorage : () => readStored(storageKey),
    noStorage,
  );

  const converted: Partial<PackageCommands> = command ? convertNpmCommand(command) : {};
  const given: Partial<PackageCommands> = { bun, pnpm, npm, yarn };
  const commands = Object.fromEntries(
    managers.flatMap((manager) => {
      const text = given[manager] ?? converted[manager];
      return text ? [[manager, text] as const] : [];
    }),
  ) as Partial<Record<CodeBlockCommandTab, string>>;
  if (agentPrompt) commands.prompt = agentPrompt;
  const tabs = (Object.keys(commands) as CodeBlockCommandTab[]).toSorted(
    (a, b) =>
      (a === "prompt" ? 99 : managers.indexOf(a)) - (b === "prompt" ? 99 : managers.indexOf(b)),
  );
  if (tabs.length === 0) return null;

  const wanted = value ?? (stored as CodeBlockCommandTab | null) ?? own;
  const active = wanted && tabs.includes(wanted) ? wanted : (tabs[0] as CodeBlockCommandTab);
  const text = commands[active] ?? "";
  const words = active === "prompt";

  const choose = (next: CodeBlockCommandTab) => {
    setOwn(next);
    if (storageKey !== false) writeStored(storageKey, next);
    onValueChange?.(next);
  };

  return (
    <CodeBlock
      {...props}
      code={text}
      language={words ? "text" : "bash"}
      prompt={!words}
      wrap={words || wrap}
      onCopy={onCopy ? (copied) => onCopy(copied, active) : undefined}
      header={
        <Segmented<CodeBlockCommandTab>
          aria-label={messages.codePackageManager}
          variant="soft"
          size="sm"
          value={active}
          onValueChange={(next) => next && choose(next)}
        >
          {tabs.map((tab) =>
            tab === "prompt" ? (
              <SegmentedItem key={tab} value={tab} icon={SparklesIcon}>
                {messages.codePrompt}
              </SegmentedItem>
            ) : (
              <SegmentedItem key={tab} value={tab} className="font-mono">
                {tab}
              </SegmentedItem>
            ),
          )}
        </Segmented>
      }
    />
  );
}

export { CodeBlockCommand };
export type { CodeBlockCommandProps, CodeBlockCommandTab };
