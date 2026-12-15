// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext } from "react";

import { Button } from "@/components/okui/button";
import { Code } from "@/components/okui/code";
import { Icon } from "@/components/okui/icon";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";

import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { cn } from "../../_lib/utils";

/** What a stage tells its Outcome row: the value the example holds, as JSON, and whether it is open. */
export type StageOutcomeState = {
  open: boolean;
  setOpen: (open: boolean) => void;
  result: string | null;
};

export const StageOutcomeContext = createContext<StageOutcomeState | null>(null);

// The third part of a stage, drawn as the last row of the source's card: a name and a fold button,
// like the header above, and under it the value as JSON in a Code of its own. It is the footer of the
// source, so the source and its outcome are one piece.
export function StageOutcome({ locale, title }: { locale: Locale; title: string }) {
  const state = useContext(StageOutcomeContext);
  if (!state) return null;
  const m = siteMessages[locale];
  const { open, setOpen, result } = state;
  return (
    <div role="group" aria-label={`${m.outcome}: ${title}`} data-open={open ? "" : undefined}>
      <div className="flex min-h-7 items-center justify-between ps-2">
        <span className="text-sm font-medium">{m.outcome}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-expanded={open}
          aria-label={open ? m.hideOutcome : m.showOutcome}
          onClick={() => setOpen(!open)}
        >
          <Icon
            icon={ChevronDownIcon}
            className={cn(
              "transition-transform motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        </Button>
      </div>
      {open ? (
        <output className="mt-1.5 block">
          {result === null ? (
            <p className="rounded-(--ok-radius-surface) bg-background px-3 py-2.5 text-sm text-muted-foreground">
              {m.outcomeEmpty}
            </p>
          ) : (
            <Code
              code={result}
              language="json"
              variant="soft"
              size="sm"
              wrap
              header={false}
              className="bg-background"
            />
          )}
        </output>
      ) : null}
    </div>
  );
}
