// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { BrainIcon } from "@/lib/okui/icons/brain";
import { cn } from "@/lib/utils";

// The line a model writes while it thinks: "Thinking" while it works, "Thought for 12 sec" when it
// is done, and the thinking itself inside, for a reader who wants it. Nothing opens before the
// model has written something, the line opens while text arrives and folds when it ends, and what
// the reader chose stays. It is a Trace line: it does not know what the thinking says.

/**
 * A length of time in seconds, written in the page's language with Western digits in both: `12 sec`,
 * `1 min 5 sec`, with the unit in the other language when the page is Arabic. Under a second it is `0 sec`, and a bad value is `""`.
 */
function formatReasoningDuration(seconds: number, locale = "en"): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "";
  const whole = Math.round(seconds);
  const part = (value: number, unit: "minute" | "second") =>
    new Intl.NumberFormat(`${locale}-u-nu-latn`, {
      style: "unit",
      unit,
      unitDisplay: "short",
    }).format(value);
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  if (minutes === 0) return part(rest, "second");
  return rest === 0
    ? part(minutes, "minute")
    : `${part(minutes, "minute")} ${part(rest, "second")}`;
}

/** Whether there is anything to show: not `null`, `undefined`, `false`, `true` or empty text. */
function hasContent(node: React.ReactNode): boolean {
  if (node === null || node === undefined || typeof node === "boolean") return false;
  if (typeof node === "string") return node.trim() !== "";
  if (Array.isArray(node)) return node.some(hasContent);
  return true;
}

type ReasoningProps = Omit<React.ComponentProps<"div">, "children"> & {
  /**
   * The thinking: text, or Markdown drawn with `Markdown`. Pass nothing until the model starts to
   * write it, and not an empty element, which counts as something.
   */
  children?: React.ReactNode;
  /** The model is thinking. The line shimmers, and opens while it has text. */
  running?: boolean;
  /** How long it thought, in seconds, once it is done. Measure it where the reply is made. */
  duration?: number;
  /** Shows a button that asks the model to stop thinking and answer. Only while it is `running`. */
  onAnswerNow?: () => void;
  /** Replaces the title. Say it in the page's language. */
  title?: React.ReactNode;
};

/**
 * One block of thinking. Pass the text as children while it arrives and set `running` until it
 * ends. With no text yet it is a plain line, so nothing opens on nothing. Once there is text it is
 * a line that opens to show it: open while `running`, folded when it ends, and once the reader
 * presses it their choice stays.
 */
function Reasoning({
  children,
  running = false,
  duration,
  onAnswerNow,
  title,
  className,
  ...props
}: ReasoningProps) {
  const messages = useMessages();
  const locale = useLocale();
  const text = hasContent(children);
  const written =
    title ??
    (running
      ? messages.reasoning.thinking
      : duration === undefined
        ? messages.reasoning.thought
        : messages.reasoning.thoughtFor(formatReasoningDuration(duration, locale)));
  const line = (
    <TraceLine status={running ? "running" : undefined}>
      {running ? <TraceIcon /> : <TraceIcon icon={BrainIcon} />}
      <TraceTitle>{written}</TraceTitle>
    </TraceLine>
  );
  return (
    <div
      data-slot="reasoning"
      data-status={running ? "running" : "done"}
      className={cn("flex min-w-0 items-start gap-1", className)}
      {...props}
    >
      <Trace className="min-w-0 flex-1">
        <TraceItem>
          {text ? (
            <TraceCollapsible running={running}>
              <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <div dir="auto" className="ok-text text-sm leading-6 text-muted-foreground">
                  {children}
                </div>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          ) : (
            <span className="inline-flex px-2 py-0.5">{line}</span>
          )}
        </TraceItem>
      </Trace>
      {running && onAnswerNow ? (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          agentConfirm={false}
          onClick={onAnswerNow}
          className="shrink-0"
        >
          {messages.reasoning.answerNow}
        </Button>
      ) : null}
    </div>
  );
}

export { Reasoning, formatReasoningDuration };
export type { ReasoningProps };
