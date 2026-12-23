// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { TONE } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

// The changes an agent proposes, reviewed one by one: each change (a hunk) is kept or rejected by a
// person, with the keyboard or the mouse, and the ones that were kept are handed back to be applied.
// It draws the changes and records the decisions. It never touches a file: you apply what it gives you.
//
// Flat, and by where it sits (layer rules 4 and 5 of docs/design-system.md): on the page or in a reply
// each change is a panel of a fill step (`soft`); inside a card or any surface the changes are `bare`,
// with no panel, so the lines that were added or removed and the buttons are never a box in a box in a
// box. It casts no shadow.

type DiffLine = {
  type: "context" | "add" | "remove";
  /** The text of the line, without the sign. */
  text: string;
};

type DiffHunk = {
  /** Unique in the review. `parseDiff` makes it from the path and the place of the hunk. */
  id: string;
  /** What the change is about, such as the function it is in. Shown after the place. */
  title?: string;
  /** The line the hunk starts at in the old file, to number the lines. */
  oldStart?: number;
  /** The line the hunk starts at in the new file, to number the lines. */
  newStart?: number;
  lines: readonly DiffLine[];
};

type DiffFile = {
  path: string;
  hunks: readonly DiffHunk[];
};

type DiffDecision = "keep" | "reject";
type DiffDecisions = Readonly<Record<string, DiffDecision>>;

type ReviewedHunk = { file: string; hunk: DiffHunk };

type DiffReviewResult = {
  kept: ReviewedHunk[];
  rejected: ReviewedHunk[];
  /** The ones nobody decided on. They are not applied. */
  undecided: ReviewedHunk[];
};

const HUNK = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@ ?(.*)$/;

/**
 * Reads a unified diff (what `git diff` writes) into files and hunks. Lines it does not know, such
 * as `index` lines and "No newline at end of file", are skipped. A file with no hunk is left out.
 */
function parseDiff(patch: string): DiffFile[] {
  const files: {
    path: string;
    hunks: { start: [number, number]; title: string; lines: DiffLine[] }[];
  }[] = [];
  let file: (typeof files)[number] | undefined;
  let hunk: (typeof files)[number]["hunks"][number] | undefined;
  let oldPath = "";
  for (const raw of patch.replace(/\r\n/g, "\n").split("\n")) {
    if (raw.startsWith("--- ")) {
      oldPath = raw.slice(4).replace(/^a\//, "");
      hunk = undefined;
      continue;
    }
    if (raw.startsWith("+++ ") && !hunk) {
      const next = raw.slice(4).replace(/^b\//, "");
      file = { path: next === "/dev/null" ? oldPath : next, hunks: [] };
      files.push(file);
      continue;
    }
    const head = HUNK.exec(raw);
    if (head && file) {
      hunk = { start: [Number(head[1]), Number(head[2])], title: head[3] ?? "", lines: [] };
      file.hunks.push(hunk);
      continue;
    }
    if (!hunk) continue;
    if (raw.startsWith("+")) hunk.lines.push({ type: "add", text: raw.slice(1) });
    else if (raw.startsWith("-")) hunk.lines.push({ type: "remove", text: raw.slice(1) });
    else if (raw.startsWith(" ")) hunk.lines.push({ type: "context", text: raw.slice(1) });
  }
  return files
    .filter((entry) => entry.hunks.length > 0)
    .map((entry) => ({
      path: entry.path,
      hunks: entry.hunks.map((item, index) => ({
        id: `${entry.path}#${index + 1}`,
        title: item.title || undefined,
        oldStart: item.start[0],
        newStart: item.start[1],
        lines: item.lines,
      })),
    }));
}

/** How many lines a hunk or a file adds and removes. */
function diffStats(source: DiffHunk | DiffFile | readonly DiffFile[]): {
  added: number;
  removed: number;
} {
  const hunks: readonly DiffHunk[] = Array.isArray(source)
    ? (source as readonly DiffFile[]).flatMap((file) => file.hunks)
    : "hunks" in source
      ? (source as DiffFile).hunks
      : [source as DiffHunk];
  let added = 0;
  let removed = 0;
  for (const hunk of hunks) {
    for (const line of hunk.lines) {
      if (line.type === "add") added++;
      else if (line.type === "remove") removed++;
    }
  }
  return { added, removed };
}

type DiffReviewProps = Omit<React.ComponentProps<"div">, "children" | "onChange"> & {
  /** The changes, by file. Or give `patch`. */
  files?: readonly DiffFile[];
  /** A unified diff, read with `parseDiff`. */
  patch?: string;
  /** What has been decided, by hunk id. Controlled. */
  decisions?: DiffDecisions;
  /** What has been decided, when you do not control it. */
  defaultDecisions?: DiffDecisions;
  /** Called with all the decisions each time one changes. */
  onDecisionsChange?: (decisions: DiffDecisions) => void;
  /** Shows the Apply button, and calls this with what was kept, rejected and left undecided. */
  onApply?: (result: DiffReviewResult) => void;
  /** Turns the buttons off, such as while the changes are being applied. */
  disabled?: boolean;
  /**
   * `soft` (the default) draws each change on a panel of a fill step. `bare` draws none, for a review
   * inside a card or any surface: a panel in a card would be a box in a box.
   */
  variant?: DiffReviewVariant;
};

/** What each change draws around itself. `bare` is no box at all. */
type DiffReviewVariant = "soft" | "bare";

const PANEL: Record<DiffReviewVariant, string> = {
  soft: "bg-(--ok-fill-1)",
  bare: "",
};

const MARK = { add: "+", remove: "−", context: "" } as const;
const FILL = {
  add: "bg-success/10",
  remove: "bg-destructive/10",
  context: "",
} as const;
const SIGN = {
  add: TONE.success.ink,
  remove: TONE.destructive.ink,
  context: "",
} as const;

/** The number of each line on each side: an added line has none in the old file, a removed one none in the new. */
function numberLines(hunk: DiffHunk) {
  const numbers: { old?: number; next?: number }[] = [];
  let oldNo = hunk.oldStart;
  let newNo = hunk.newStart;
  for (const line of hunk.lines) {
    numbers.push({
      old: line.type !== "add" ? oldNo : undefined,
      next: line.type !== "remove" ? newNo : undefined,
    });
    if (oldNo !== undefined && line.type !== "add") oldNo++;
    if (newNo !== undefined && line.type !== "remove") newNo++;
  }
  return numbers;
}

function HunkLines({
  hunk,
  label,
  name,
}: {
  hunk: DiffHunk;
  label: { add: string; remove: string };
  name: string;
}) {
  const numbers = numberLines(hunk);
  // Long lines scroll sideways, so the block can be reached by keyboard.
  return (
    <div
      dir="ltr"
      role="group"
      aria-label={name}
      tabIndex={0}
      className="ok-focus-ring overflow-x-auto py-1 font-mono text-xs leading-5"
    >
      {hunk.lines.map((line, index) => (
        <div
          key={index}
          data-type={line.type}
          className={cn("flex min-w-max items-baseline", FILL[line.type])}
        >
          <span
            aria-hidden
            className="w-10 shrink-0 pe-2 text-end text-muted-foreground tabular-nums select-none"
          >
            {numbers[index]?.old ?? ""}
          </span>
          <span
            aria-hidden
            className="w-10 shrink-0 pe-2 text-end text-muted-foreground tabular-nums select-none"
          >
            {numbers[index]?.next ?? ""}
          </span>
          <span aria-hidden className={cn("w-4 shrink-0 select-none", SIGN[line.type])}>
            {MARK[line.type]}
          </span>
          {line.type !== "context" ? (
            <span className="sr-only">{line.type === "add" ? label.add : label.remove}: </span>
          ) : null}
          <span className="pe-3 whitespace-pre">{line.text || " "}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * A review of the changes an agent proposes. Give the `files`, or a `patch`; a person keeps or rejects
 * each change (Y and N on the keyboard, J and K to move), and `onApply` hears which were kept.
 * Applying is for a person, so the button carries `data-agent-confirm`. Nothing is applied here.
 */
function DiffReview({
  files: given,
  patch,
  decisions: controlled,
  defaultDecisions,
  onDecisionsChange,
  onApply,
  disabled,
  variant = "soft",
  className,
  "aria-label": ariaLabel,
  ...props
}: DiffReviewProps) {
  const messages = useMessages();
  const copy = messages.diffReview;
  const locale = useLocale();
  const count = new Intl.NumberFormat(`${locale}-u-nu-latn`);
  const files = React.useMemo(() => given ?? (patch ? parseDiff(patch) : []), [given, patch]);
  const [own, setOwn] = React.useState<DiffDecisions>(defaultDecisions ?? {});
  const decisions = controlled ?? own;
  const nodes = React.useRef(new Map<string, HTMLElement>());

  const all: ReviewedHunk[] = files.flatMap((file) =>
    file.hunks.map((hunk) => ({ file: file.path, hunk })),
  );
  const kept = all.filter((entry) => decisions[entry.hunk.id] === "keep");
  const rejected = all.filter((entry) => decisions[entry.hunk.id] === "reject");
  const undecided = all.filter((entry) => decisions[entry.hunk.id] === undefined);
  const total = diffStats(files);

  const decide = (changes: readonly ReviewedHunk[], value: DiffDecision | undefined) => {
    const next: Record<string, DiffDecision> = { ...decisions };
    for (const { hunk } of changes) {
      if (value === undefined) delete next[hunk.id];
      else next[hunk.id] = value;
    }
    setOwn(next);
    onDecisionsChange?.(next);
  };
  const move = (id: string, step: number) => {
    const at = all.findIndex((entry) => entry.hunk.id === id);
    const target = all[at + step];
    if (target) nodes.current.get(target.hunk.id)?.focus();
  };

  if (all.length === 0) {
    return (
      <div
        data-slot="diff-review"
        className={cn("ok-text text-sm text-muted-foreground", className)}
        {...props}
      >
        {copy.empty}
      </div>
    );
  }

  const places = new Map(all.map((entry, at) => [entry.hunk.id, at + 1]));
  return (
    <div
      role="region"
      aria-label={ariaLabel ?? copy.label}
      data-slot="diff-review"
      data-variant={variant}
      className={cn("ok-text flex min-w-0 flex-col gap-3 text-sm", className)}
      {...props}
    >
      <div
        data-slot="diff-review-header"
        className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2"
      >
        <p className="me-auto text-muted-foreground tabular-nums">
          <span>{copy.changes(count.format(all.length))}</span>
          <span>{` · ${copy.keptCount(count.format(kept.length))}`}</span>
          <span>{` · ${copy.rejectedCount(count.format(rejected.length))}`}</span>
          <bdi dir="ltr">
            {" · "}
            <span className={TONE.success.ink}>+{count.format(total.added)}</span>{" "}
            <span className={TONE.destructive.ink}>−{count.format(total.removed)}</span>
          </bdi>
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          agentConfirm={false}
          disabled={disabled}
          onClick={() => decide(all, "keep")}
        >
          {copy.keepAll}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          agentConfirm={false}
          disabled={disabled}
          onClick={() => decide(all, "reject")}
        >
          {copy.rejectAll}
        </Button>
        {onApply ? (
          <Button
            type="button"
            size="sm"
            disabled={disabled || kept.length === 0}
            data-agent-confirm={messages.confirmByPerson}
            onClick={() => onApply({ kept, rejected, undecided })}
          >
            {copy.apply(count.format(kept.length), count.format(all.length))}
          </Button>
        ) : null}
      </div>
      <p className="sr-only">{copy.hint}</p>
      {files.map((file) => {
        const stats = diffStats(file);
        const mine = all.filter((entry) => entry.file === file.path);
        return (
          <section
            key={file.path}
            data-slot="diff-review-file"
            className="flex min-w-0 flex-col gap-2"
          >
            <div className="flex min-w-0 items-center gap-2">
              <bdi dir="ltr" className="min-w-0 truncate font-mono text-[0.9em] font-medium">
                {file.path}
              </bdi>
              <bdi dir="ltr" className="shrink-0 text-xs tabular-nums">
                <span className={TONE.success.ink}>+{count.format(stats.added)}</span>{" "}
                <span className={TONE.destructive.ink}>−{count.format(stats.removed)}</span>
              </bdi>
              {mine.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  agentConfirm={false}
                  disabled={disabled}
                  className="ms-auto"
                  onClick={() => decide(mine, "keep")}
                >
                  {copy.keepFile}
                </Button>
              ) : null}
            </div>
            {file.hunks.map((hunk) => {
              const decision = decisions[hunk.id];
              const place = places.get(hunk.id) ?? 0;
              return (
                <div
                  key={hunk.id}
                  ref={(node) => {
                    if (node) nodes.current.set(hunk.id, node);
                    else nodes.current.delete(hunk.id);
                  }}
                  role="group"
                  tabIndex={0}
                  aria-label={copy.hunk(count.format(place), count.format(all.length), file.path)}
                  aria-keyshortcuts="y n j k"
                  data-slot="diff-review-hunk"
                  data-decision={decision}
                  className={cn(
                    "ok-focus-ring flex min-w-0 flex-col rounded-(--ok-radius-surface)",
                    PANEL[variant],
                  )}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget || disabled) return;
                    if (event.altKey || event.ctrlKey || event.metaKey) return;
                    const key = event.key.toLowerCase();
                    if (key === "y") decide([{ file: file.path, hunk }], "keep");
                    else if (key === "n") decide([{ file: file.path, hunk }], "reject");
                    else if (key === "j") move(hunk.id, 1);
                    else if (key === "k") move(hunk.id, -1);
                    else return;
                    event.preventDefault();
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2 px-(--ok-space-inset-sm) pt-(--ok-space-inset-xs)">
                    {hunk.title ? (
                      <bdi
                        dir="ltr"
                        className="min-w-0 truncate font-mono text-xs text-muted-foreground"
                      >
                        {hunk.title}
                      </bdi>
                    ) : null}
                    <span className="ms-auto flex shrink-0 items-center gap-1">
                      <span className="text-xs text-muted-foreground">
                        {decision === "keep"
                          ? copy.kept
                          : decision === "reject"
                            ? copy.rejected
                            : copy.undecided}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant={decision === "keep" ? "secondary" : "ghost"}
                        agentConfirm={false}
                        disabled={disabled}
                        aria-pressed={decision === "keep"}
                        onClick={() =>
                          decide(
                            [{ file: file.path, hunk }],
                            decision === "keep" ? undefined : "keep",
                          )
                        }
                      >
                        <Icon icon={CheckIcon} aria-hidden className="size-3.5" />
                        {copy.keep}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={decision === "reject" ? "secondary" : "ghost"}
                        agentConfirm={false}
                        disabled={disabled}
                        aria-pressed={decision === "reject"}
                        onClick={() =>
                          decide(
                            [{ file: file.path, hunk }],
                            decision === "reject" ? undefined : "reject",
                          )
                        }
                      >
                        <Icon icon={CloseIcon} aria-hidden className="size-3.5" />
                        {copy.reject}
                      </Button>
                    </span>
                  </div>
                  <div className={cn(decision === "reject" && "opacity-(--ok-disabled-opacity)")}>
                    <HunkLines
                      hunk={hunk}
                      label={{ add: copy.added, remove: copy.removed }}
                      name={file.path}
                    />
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

export { DiffReview, diffStats, parseDiff };
export type {
  DiffReviewVariant,
  DiffDecision,
  DiffDecisions,
  DiffFile,
  DiffHunk,
  DiffLine,
  DiffReviewProps,
  DiffReviewResult,
  ReviewedHunk,
};
