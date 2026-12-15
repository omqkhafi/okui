// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Code, type CodeProps } from "@/components/okui/code";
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

type CodeCommandTab = PackageManager | "prompt";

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

type CodeCommandProps = Omit<
  CodeProps,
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
  value?: CodeCommandTab;
  /** The tab shown until the reader has chosen one. */
  defaultValue?: CodeCommandTab;
  /** Called when the reader picks a tab. */
  onValueChange?: (value: CodeCommandTab) => void;
  /** Where the choice is kept in `localStorage`, or `false` to keep none. */
  storageKey?: string | false;
  /** Called after the command has been copied, with the tab it was on. */
  onCopy?: (command: string, tab: CodeCommandTab) => void;
};

function CodeCommand({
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
}: CodeCommandProps) {
  const messages = useMessages();
  const [own, setOwn] = React.useState<CodeCommandTab | undefined>(defaultValue);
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
  ) as Partial<Record<CodeCommandTab, string>>;
  if (agentPrompt) commands.prompt = agentPrompt;
  const tabs = (Object.keys(commands) as CodeCommandTab[]).toSorted(
    (a, b) =>
      (a === "prompt" ? 99 : managers.indexOf(a)) - (b === "prompt" ? 99 : managers.indexOf(b)),
  );
  if (tabs.length === 0) return null;

  const wanted = value ?? (stored as CodeCommandTab | null) ?? own;
  const active = wanted && tabs.includes(wanted) ? wanted : (tabs[0] as CodeCommandTab);
  const text = commands[active] ?? "";
  const words = active === "prompt";

  const choose = (next: CodeCommandTab) => {
    setOwn(next);
    if (storageKey !== false) writeStored(storageKey, next);
    onValueChange?.(next);
  };

  return (
    <Code
      {...props}
      code={text}
      language={words ? "text" : "bash"}
      prompt={!words}
      wrap={words || wrap}
      onCopy={onCopy ? (copied) => onCopy(copied, active) : undefined}
      header={
        <Segmented<CodeCommandTab>
          aria-label={messages.codePackageManager}
          variant="soft"
          size="sm"
          // On the card there is no track: only the checked item is a pill, of the page's fill.
          className="bg-transparent [--ok-lit:0_0_transparent] [--ok-seg-fill:var(--background)] [--ok-seg-lift:0_0_transparent]"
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

export { CodeCommand };
export type { CodeCommandProps, CodeCommandTab };
