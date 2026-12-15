// SPDX-License-Identifier: Apache-2.0
"use client";

import { createContext, useContext } from "react";

import { Button } from "@/components/okui/button";
import { Code } from "@/components/okui/code";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { useCopy } from "@/hooks/okui/use-micro-interaction";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { CopyIcon } from "@/lib/okui/icons/copy";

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

// The third part of a stage, drawn as the last row of the source's surface: a name and a fold button,
// like the header above, and under it the value as JSON, with nothing between them. It is the footer
// of the source, so the source and its outcome are one piece. The negative margins take back the
// padding the footer of a Code gives its content, so the row lines up with the header.
export function StageOutcome({ locale, title }: { locale: Locale; title: string }) {
  const state = useContext(StageOutcomeContext);
  if (!state) return null;
  const m = siteMessages[locale];
  const messages = useMessages();
  const { copied, copy } = useCopy();
  const { open, setOpen, result } = state;
  return (
    <div
      role="group"
      aria-label={`${m.outcome}: ${title}`}
      data-open={open ? "" : undefined}
      className="-mx-3 -mb-2"
    >
      <div className="flex min-h-9 items-center justify-between py-1 ps-3 pe-1">
        <span className="text-sm font-medium">{m.outcome}</span>
        <div className="flex items-center gap-1">
          {result === null ? null : (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={copied ? messages.codeCopied : messages.codeCopy}
              onClick={() => void copy(result)}
            >
              <Icon icon={copied ? CheckIcon : CopyIcon} />
            </Button>
          )}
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
      </div>
      {open ? (
        <output className="block">
          {result === null ? (
            <p className="px-3 pb-3 text-sm text-muted-foreground">{m.outcomeEmpty}</p>
          ) : (
            <Code
              code={result}
              language="json"
              variant="soft"
              size="sm"
              wrap
              header={false}
              className="bg-transparent [&_[data-slot=code-actions]]:hidden"
            />
          )}
        </output>
      ) : null}
    </div>
  );
}
