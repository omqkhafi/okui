// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Toggle } from "@/components/okui/toggle";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";
import { Icon } from "@/components/okui/icon";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { CloseCircleIcon } from "@/lib/okui/icons/close-circle";
import { FileEditIcon } from "@/lib/okui/icons/file-edit";
import { FileIcon } from "@/lib/okui/icons/file";
import { GlobeIcon } from "@/lib/okui/icons/globe";
import { SearchIcon } from "@/lib/okui/icons/search";
import { TerminalIcon } from "@/lib/okui/icons/terminal";
import { UndoIcon } from "@/lib/okui/icons/undo";
import { WrenchIcon } from "@/lib/okui/icons/wrench";
import { cn } from "@/lib/utils";

// The record of one agent run, one line for each thing it did: it read a file, wrote one, ran a
// command, searched, fetched. A person reads it afterwards to see what happened, filters it down to
// the writes or to what failed, and takes back a change that can be taken back. Every line is a
// Trace line. It records and carries nothing out: you tell it what happened, and you undo it.

type ActivityKind = "read" | "write" | "command" | "search" | "network" | "other";

/** `done` is the default. `running` is happening now. `denied` was refused by a person. */
type ActivityStatus = "running" | "done" | "error" | "denied" | "undone";

type ActivityEntry = {
  /** Unique in the list. */
  id: string;
  kind: ActivityKind;
  /** What it acted on: a path, a command, a query, an address. Shown as written, left to right. */
  target: string;
  status?: ActivityStatus;
  /** When it happened, as a date or milliseconds. */
  at?: Date | number;
  /** How long it took, in seconds. */
  duration?: number;
  /** More about it: the output, the diff, the error. The line opens to show it. */
  detail?: React.ReactNode;
  /** Shows an Undo button on a `done` line. */
  reversible?: boolean;
};

type ActivityProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What happened, oldest first. Add to the end while the run goes on. */
  entries: readonly ActivityEntry[];
  /** When the run began. The time of a line then reads as how far into the run it was: `+0:12`. */
  startedAt?: Date | number;
  /** Shows the counts and the filters above the list. */
  filters?: boolean;
  /** Called with the entry when a person asks to undo it. Mark the entry `undone` after you have. */
  onUndo?: (entry: ActivityEntry) => void;
};

const ICONS = {
  read: FileIcon,
  write: FileEditIcon,
  command: TerminalIcon,
  search: SearchIcon,
  network: GlobeIcon,
  other: WrenchIcon,
} as const;

const KINDS = Object.keys(ICONS) as ActivityKind[];

const toMs = (value: Date | number | undefined) =>
  value === undefined ? undefined : value instanceof Date ? value.getTime() : value;

/** `m:ss` in Western digits, for how far into a run something happened. */
function formatOffset(seconds: number): string {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * The record of an agent's run. Give the `entries`; it draws one line for each, counts them, and
 * lets a reader show only some kinds or only what went wrong. A line with `detail` opens, and a
 * `reversible` one has Undo. The list is a log: a line added while it is read is announced.
 */
function Activity({
  entries,
  startedAt,
  filters = true,
  onUndo,
  className,
  "aria-label": ariaLabel,
  ...props
}: ActivityProps) {
  const messages = useMessages();
  const copy = messages.activity;
  const locale = useLocale();
  const latin = `${locale}-u-nu-latn`;
  const count = new Intl.NumberFormat(latin);
  const seconds = new Intl.NumberFormat(latin, {
    style: "unit",
    unit: "second",
    unitDisplay: "narrow",
    maximumFractionDigits: 1,
  });
  const clock = new Intl.DateTimeFormat(latin, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const [shown, setShown] = React.useState<ReadonlySet<ActivityKind>>(() => new Set(KINDS));
  const [problems, setProblems] = React.useState(false);
  const start = toMs(startedAt);

  const present = KINDS.filter((kind) => entries.some((entry) => entry.kind === kind));
  const failed = entries.filter((entry) => entry.status === "error").length;
  const undone = entries.filter((entry) => entry.status === "undone").length;
  const wrong = (entry: ActivityEntry) => entry.status === "error" || entry.status === "denied";
  const visible = entries.filter((entry) => shown.has(entry.kind) && (!problems || wrong(entry)));
  const narrowed = visible.length !== entries.length;

  const toggle = (kind: ActivityKind, on: boolean) =>
    setShown((current) => {
      const next = new Set(current);
      if (on) next.add(kind);
      else next.delete(kind);
      return next;
    });

  const meta = (entry: ActivityEntry) => {
    const parts: string[] = [];
    const at = toMs(entry.at);
    if (at !== undefined) {
      parts.push(start !== undefined ? `+${formatOffset((at - start) / 1000)}` : clock.format(at));
    }
    if (entry.duration !== undefined) parts.push(seconds.format(entry.duration));
    const status = entry.status ?? "done";
    if (status !== "done") parts.push(copy.status[status]);
    return parts.join(" · ");
  };

  return (
    <div
      data-slot="activity"
      data-filtered={narrowed ? "" : undefined}
      className={cn("ok-text flex min-w-0 flex-col gap-3 text-sm", className)}
      {...props}
    >
      {filters && entries.length > 0 ? (
        <div data-slot="activity-header" className="flex min-w-0 flex-wrap items-center gap-2">
          <p className="me-auto text-muted-foreground tabular-nums">
            <span>{copy.total(count.format(entries.length))}</span>
            {failed > 0 ? (
              <span className="text-destructive">
                {" · "}
                {copy.failed(count.format(failed))}
              </span>
            ) : null}
            {undone > 0 ? <span>{` · ${copy.undone(count.format(undone))}`}</span> : null}
          </p>
          {present.length > 1
            ? present.map((kind) => (
                <Toggle
                  key={kind}
                  size="sm"
                  pressed={shown.has(kind)}
                  onPressedChange={(on) => toggle(kind, on)}
                  aria-label={copy.kinds[kind]}
                  data-kind={kind}
                  className="gap-1.5"
                >
                  <Icon icon={ICONS[kind]} aria-hidden className="size-3.5" />
                  {copy.kinds[kind]}
                  <bdi dir="ltr" className="tabular-nums text-muted-foreground">
                    {count.format(entries.filter((entry) => entry.kind === kind).length)}
                  </bdi>
                </Toggle>
              ))
            : null}
          {failed + entries.filter((entry) => entry.status === "denied").length > 0 ? (
            <Toggle
              size="sm"
              pressed={problems}
              onPressedChange={setProblems}
              aria-label={copy.problemsOnly}
              data-kind="problems"
            >
              {copy.problemsOnly}
            </Toggle>
          ) : null}
        </div>
      ) : null}
      <div
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label={ariaLabel ?? copy.label}
      >
        {visible.length === 0 ? (
          <p data-slot="activity-empty" className="px-2 py-1 text-muted-foreground">
            {entries.length === 0 ? copy.empty : copy.noMatch}
          </p>
        ) : (
          <Trace>
            {visible.map((entry) => {
              const status = entry.status ?? "done";
              const note = meta(entry);
              const line = (
                <TraceLine
                  status={
                    status === "running" ? "running" : status === "error" ? "error" : undefined
                  }
                >
                  {status === "denied" ? (
                    <TraceIcon icon={CloseCircleIcon} />
                  ) : status === "undone" ? (
                    <TraceIcon icon={UndoIcon} />
                  ) : status === "running" || status === "error" ? (
                    <TraceIcon />
                  ) : (
                    <TraceIcon icon={ICONS[entry.kind]} />
                  )}
                  <TraceTitle className={cn(status === "undone" && "line-through")}>
                    {copy.verbs[entry.kind]}{" "}
                    <bdi dir="ltr" className="font-mono text-[0.9em]">
                      {entry.target}
                    </bdi>
                  </TraceTitle>
                  {note ? <TraceDescription>{note}</TraceDescription> : null}
                </TraceLine>
              );
              const undo =
                onUndo && entry.reversible && status === "done" ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    agentConfirm={false}
                    className="h-7 shrink-0"
                    onClick={() => onUndo(entry)}
                  >
                    <Icon icon={UndoIcon} aria-hidden className="size-3.5" />
                    {copy.undo}
                    <span className="sr-only">{` ${entry.target}`}</span>
                  </Button>
                ) : null;
              return (
                <TraceItem
                  key={entry.id}
                  data-kind={entry.kind}
                  data-status={status}
                  className="flex min-w-0 items-start gap-1"
                >
                  <div className="min-w-0 flex-1">
                    {entry.detail ? (
                      <TraceCollapsible
                        running={status === "running"}
                        defaultOpen={status === "error"}
                      >
                        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
                        <TraceCollapsibleContent>{entry.detail}</TraceCollapsibleContent>
                      </TraceCollapsible>
                    ) : (
                      <span className="inline-flex px-2 py-0.5">{line}</span>
                    )}
                  </div>
                  {undo}
                </TraceItem>
              );
            })}
          </Trace>
        )}
      </div>
    </div>
  );
}

export { Activity, formatOffset };
export type { ActivityEntry, ActivityKind, ActivityProps, ActivityStatus };
