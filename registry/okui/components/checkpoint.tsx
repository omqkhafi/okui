// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { FlagIcon } from "@/lib/okui/icons/flag";
import { ShieldCheckIcon } from "@/lib/okui/icons/shield-check";
import { UndoIcon } from "@/lib/okui/icons/undo";
import { cn } from "@/lib/utils";

// A point where an agent stops for a decision that is not a yes or a no: which way to go, how far.
// Each way can carry a risk. Once a person chooses, the question folds into a receipt that keeps what
// was chosen and how risky it was, with a way back for a little while if you allow one. It decides
// nothing and carries out nothing: you hear the choice and the undo in callbacks.

type CheckpointRisk = "low" | "medium" | "high";

type CheckpointOption = {
  /** What you get back in `onValueChange`. Unique in the list. */
  value: string;
  /** The words on the button. */
  label: React.ReactNode;
  /** One line under the label about what it will do. */
  description?: React.ReactNode;
  /** How risky this way is. Said in words and drawn with an icon, never by color alone. */
  risk?: CheckpointRisk;
  /** Marks the way the agent suggests. */
  recommended?: boolean;
};

type CheckpointProps = Omit<
  React.ComponentProps<"div">,
  "title" | "children" | "defaultValue" | "onChange"
> & {
  /** The question, such as "Merge the migration into main?". */
  title: React.ReactNode;
  /** What is at stake, in a sentence. */
  description?: React.ReactNode;
  /** The ways to go. Press the number of one to choose it. */
  options: readonly CheckpointOption[];
  /** The choice made. Undefined while it is still open. Controlled. */
  value?: string;
  /** The choice made, when it starts decided and you do not control it. */
  defaultValue?: string;
  /** Called with the value a person chose, and with `undefined` when they undo it. */
  onValueChange?: (value: string | undefined) => void;
  /** Called when a person undoes the choice, with the value that was chosen. Shows an Undo button. */
  onUndo?: (value: string) => void;
  /** How long Undo stays, in seconds. Without it, it stays as long as the receipt is shown. */
  undoSeconds?: number;
  /** Turns the buttons off, such as while your answer is on its way. */
  disabled?: boolean;
};

const RISK_ICON = { low: ShieldCheckIcon, medium: AlertIcon, high: AlertCircleIcon } as const;
const RISK_TONE = {
  low: "text-muted-foreground",
  medium: "text-warning",
  high: "text-destructive",
} as const;

const nameOf = (option: CheckpointOption) =>
  typeof option.label === "string" ? option.label : option.value;

function Risk({ risk }: { risk: CheckpointRisk }) {
  const copy = useMessages().checkpoint;
  return (
    <span
      data-slot="checkpoint-risk"
      data-risk={risk}
      className={cn("inline-flex shrink-0 items-center gap-1 text-xs", RISK_TONE[risk])}
    >
      <Icon icon={RISK_ICON[risk]} aria-hidden className="size-3.5" />
      {copy.risk[risk]}
    </span>
  );
}

/**
 * A decision an agent waits on. Pass the `title` and the `options`, and listen to `onValueChange`.
 * Once `value` is set it folds into a receipt: what was chosen, its risk, and Undo if you pass
 * `onUndo`. Each way carries `data-agent-confirm`, so an agent that drives the page does not choose
 * for the person.
 */
function Checkpoint({
  title,
  description,
  options,
  value: given,
  defaultValue,
  onValueChange,
  onUndo,
  undoSeconds,
  disabled,
  className,
  onKeyDown,
  ...props
}: CheckpointProps) {
  const messages = useMessages();
  const copy = messages.checkpoint;
  const locale = useLocale();
  const id = React.useId();
  const [own, setOwn] = React.useState<string | undefined>(defaultValue);
  const controlled = given !== undefined;
  const value = controlled ? given : own;
  const chosen = options.find((option) => option.value === value);
  const [announce, setAnnounce] = React.useState("");
  const [left, setLeft] = React.useState<number>();

  const decide = (next: string | undefined) => {
    // Kept even when controlled, so a value taken away does not bring an old choice back.
    setOwn(next);
    onValueChange?.(next);
  };
  const pick = (option: CheckpointOption) => {
    setAnnounce(copy.chose(nameOf(option)));
    decide(option.value);
  };

  // The Undo window counts down. Its state is cleared when it ends, not when it starts.
  const decided = chosen !== undefined;
  React.useEffect(() => {
    if (!decided || undoSeconds === undefined) return;
    const end = Date.now() + undoSeconds * 1000;
    const timer = window.setInterval(() => {
      setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    }, 250);
    return () => {
      window.clearInterval(timer);
      setLeft(undefined);
    };
  }, [decided, undoSeconds, value]);

  const number = new Intl.NumberFormat(`${locale}-u-nu-latn`);
  const keys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled || decided) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = Number(event.key) - 1;
    const option = Number.isInteger(index) && index >= 0 ? options[index] : undefined;
    if (!option) return;
    event.preventDefault();
    pick(option);
  };

  const status = (
    <span role="status" data-slot="checkpoint-status" className="sr-only">
      {announce}
    </span>
  );
  if (chosen) {
    const canUndo = onUndo !== undefined && (undoSeconds === undefined || left !== 0);
    return (
      <>
        {status}
        <div
          data-slot="checkpoint"
          data-state="decided"
          data-risk={chosen.risk}
          className={cn(
            "ok-text flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-6 text-muted-foreground",
            className,
          )}
          {...props}
        >
          <Icon icon={CheckCircleIcon} aria-hidden className="size-4 shrink-0" />
          <span className="min-w-0">
            <span className="text-foreground">{title}</span>
            <span> · </span>
            <span className="font-medium text-foreground">{chosen.label}</span>
          </span>
          {chosen.risk ? <Risk risk={chosen.risk} /> : null}
          {canUndo ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              agentConfirm={false}
              disabled={disabled}
              className="-my-1 h-7"
              onClick={() => {
                setAnnounce(copy.undone);
                onUndo?.(chosen.value);
                decide(undefined);
              }}
            >
              <Icon icon={UndoIcon} aria-hidden className="size-3.5" />
              {copy.undo}
              {undoSeconds !== undefined ? (
                <bdi dir="ltr" className="tabular-nums text-muted-foreground">
                  {number.format(left ?? undoSeconds)}
                </bdi>
              ) : null}
            </Button>
          ) : null}
        </div>
      </>
    );
  }

  return (
    <>
      {status}
      <div
        role="group"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
        data-slot="checkpoint"
        data-state="open"
        className={cn(
          "flex min-w-0 flex-col gap-3 rounded-(--ok-radius-surface) bg-muted p-3 text-sm",
          className,
        )}
        onKeyDown={keys}
        {...props}
      >
        <div className="flex min-w-0 items-start gap-2">
          <Icon
            icon={FlagIcon}
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p id={`${id}-title`} className="ok-text font-medium">
              {title}
            </p>
            {description ? (
              <div id={`${id}-description`} className="ok-text text-muted-foreground">
                {description}
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          {options.map((option, index) => (
            <Button
              key={option.value}
              type="button"
              variant="secondary"
              agentConfirm={false}
              disabled={disabled}
              aria-keyshortcuts={index < 9 ? String(index + 1) : undefined}
              data-agent-confirm={messages.confirmByPerson}
              data-recommended={option.recommended ? "" : undefined}
              className="h-auto min-h-9 w-full min-w-0 justify-start gap-3 py-2 text-start font-normal"
              onClick={() => pick(option)}
            >
              {index < 9 ? (
                <kbd
                  aria-hidden
                  className="inline-flex size-5 shrink-0 items-center justify-center rounded-(--ok-radius-control) bg-background/60 font-mono text-xs tabular-nums text-muted-foreground"
                >
                  {number.format(index + 1)}
                </kbd>
              ) : null}
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="ok-text flex flex-wrap items-center gap-x-2 font-medium">
                  {option.label}
                  {option.recommended ? (
                    <span className="text-xs font-normal text-muted-foreground">
                      {copy.recommended}
                    </span>
                  ) : null}
                </span>
                {option.description ? (
                  <span className="ok-text whitespace-normal text-muted-foreground">
                    {option.description}
                  </span>
                ) : null}
              </span>
              {option.risk ? <Risk risk={option.risk} /> : null}
            </Button>
          ))}
        </div>
      </div>
    </>
  );
}

export { Checkpoint };
export type { CheckpointOption, CheckpointProps, CheckpointRisk };
