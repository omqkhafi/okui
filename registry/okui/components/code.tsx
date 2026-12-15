// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the Arc code block (https://uiarc.dev/components/code-block).
//
// MIT License
//
// Copyright (c) 2026 Elia Kuratli
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon, SourceIcon, type IconSource } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { useMessages } from "@/hooks/okui/use-messages";
import { fileIconOf } from "@/lib/okui/code-file-icon";
import {
  highlightCode,
  languageName,
  splitCodeLines,
  stripAnsi,
  type CodeTokenKind,
} from "@/lib/okui/code-highlight";
import { AddSquareIcon } from "@/lib/okui/icons/add-square";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { SpinnerIcon } from "@/lib/okui/icons/spinner";
import { TextWrapIcon } from "@/lib/okui/icons/text-wrap";
import { swapMotion } from "@/lib/okui/micro";
import { DURATION, EASE_OUT, SPRING_PANEL } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

// Source code with a header that names it, copies it, downloads it and wraps it. A long source can
// be cut to a few lines that open in place, lines can be numbered, marked or shown as a diff, and
// code that is still being written (a model's answer) can be followed as it grows. The code is
// always left to right, whatever the direction of the page.

// Every color is at 4.5:1 or more on the muted fill and on the page, in both themes.
const TOKEN: Record<CodeTokenKind, string> = {
  comment: "text-muted-foreground italic",
  string: "text-emerald-800 dark:text-emerald-300",
  number: "text-amber-800 dark:text-amber-300",
  keyword: "text-violet-700 dark:text-violet-300",
  type: "text-sky-800 dark:text-sky-300",
  tag: "text-sky-800 dark:text-sky-300",
  function: "text-rose-800 dark:text-rose-300",
  property: "text-yellow-800 dark:text-yellow-200",
  punctuation: "text-muted-foreground",
  error: "text-red-800 dark:text-red-300",
  warning: "text-amber-800 dark:text-amber-300",
  success: "text-emerald-800 dark:text-emerald-300",
  info: "text-sky-800 dark:text-sky-300",
};

/** How long the check stands for a copy that worked. */
const COPIED_MS = 1500;

/** What a downloaded file is called when the block has no file name: `code.` and one of these. */
const EXTENSION: Record<string, string> = {
  bash: "sh",
  sh: "sh",
  shell: "sh",
  zsh: "sh",
  typescript: "ts",
  javascript: "js",
  python: "py",
  yaml: "yaml",
  diff: "patch",
  text: "txt",
};

/** A line, or a run of lines written `"3-5"`, as the gutter counts them. */
type CodeLineRange = number | `${number}-${number}`;

function lineSet(lines: readonly CodeLineRange[] | undefined) {
  const set = new Set<number>();
  for (const item of lines ?? []) {
    if (typeof item === "number") set.add(item);
    else {
      const [from = 0, to = 0] = item.split("-").map(Number);
      for (let at = from; at <= to && at - from < 10_000; at += 1) set.add(at);
    }
  }
  return set;
}

// A line outside the focus: dimmed and slightly blurred, back in full while the pointer is over the
// block or something in it has the focus. A reader who asked for more contrast sees every line.
const DIM =
  "transition-[opacity,filter] duration-200 motion-reduce:transition-none data-dimmed:opacity-40 data-dimmed:blur-[1.5px] group-hover/code:data-dimmed:opacity-100 group-hover/code:data-dimmed:blur-none group-focus-within/code:data-dimmed:opacity-100 group-focus-within/code:data-dimmed:blur-none contrast-more:data-dimmed:opacity-100 contrast-more:data-dimmed:blur-none forced-colors:data-dimmed:opacity-100 forced-colors:data-dimmed:blur-none";

type LineKind = "added" | "removed" | "marked" | "command" | undefined;

// The fill of a line that is marked, added or removed.
const TINT = {
  added: "bg-emerald-500/10",
  removed: "bg-rose-500/10",
  marked: "bg-foreground/[0.07] contrast-more:border-s-2 contrast-more:border-foreground",
  command: "",
} as const;

// What stands in the margin of a line, drawn by CSS so that a selection never picks it up.
const SIGN = {
  added: "after:text-emerald-800 dark:after:text-emerald-300 after:content-['+']",
  removed: "after:text-rose-800 dark:after:text-rose-300 after:content-['−']",
  command: "after:text-muted-foreground after:content-['$']",
} as const;

// What a block shows and copies: ANSI escapes color the code and are not part of it.
function shown(code: string, name: string) {
  return name === "ansi" ? stripAnsi(code) : code;
}

// An icon on its own is named by a tooltip, on hover and on keyboard focus. The tooltip is the
// control's name (`type="label"`), so the control carries no `aria-label` of its own.
function Hint({
  label,
  control,
  children,
}: {
  label: string;
  control: React.ReactElement;
  children: React.ReactNode;
}) {
  return (
    <Tooltip type="label">
      <TooltipTrigger render={control}>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

type CodeProps = Omit<React.ComponentProps<"section">, "children" | "onCopy"> & {
  /** Shown, and copied by the button. */
  code: string;
  /** The name in the header. Without one the header says "Source code". */
  filename?: string;
  /** Named in the header and used to color the source. `text` leaves it plain. */
  language?: string;
  /**
   * The icon before the name in the header. By default it follows the file name's extension, then
   * the language, then a plain code-file icon. Give an OKUI icon or an element of your own, or
   * `false` for none.
   */
  icon?: IconSource | false;
  /** Cuts a longer source to this many lines, with a button that shows the rest. */
  maxLines?: number;
  /** A button at the end of the header that folds the block to its header, and opens it again. */
  foldable?: boolean;
  /** Stops the block at this height (pixels, or any CSS length) and scrolls the rest. */
  maxHeight?: number | string;
  /** Takes the place of the file name, for tabs of your own. `false` leaves the header out. */
  header?: React.ReactNode;
  /** A row between the header and the source. */
  toolbar?: React.ReactNode;
  /** A row under the source. */
  footer?: React.ReactNode;
  /** Controls before the copy button. */
  actions?: React.ReactNode;
  /** What the copy button says in place of "Copy code", such as what it copies. */
  copyLabel?: string;
  /**
   * `panel` is a muted card with the header on it and the code on a panel of the page's fill.
   * `soft` is one muted surface, header and code together.
   */
  variant?: "panel" | "soft";
  /** `sm` is for a block inside a card or a message. */
  size?: "default" | "sm";
  /** Numbers the lines in a gutter that is not part of the text, so it is never copied. */
  lineNumbers?: boolean;
  /** The number of the first line. */
  startLine?: number;
  /** Marks lines by their number in the gutter: `[2, "4-6"]`. */
  highlightLines?: readonly CodeLineRange[];
  /** Marks lines as added or removed with a `+` or a `−` in the margin, which is not copied. */
  diff?: { added?: readonly CodeLineRange[]; removed?: readonly CodeLineRange[] };
  /**
   * Focuses these lines (by their number in the gutter): the rest is dimmed and a little blurred
   * until the pointer is over the block or it has the focus. Nothing is dimmed under more contrast.
   */
  focusLines?: readonly CodeLineRange[];
  /** Adds a button that copies only the added lines, without their signs. Needs `diff` or a patch. */
  copyAdded?: boolean;
  /** Puts `$` before each command of a shell source. A string is used in its place. */
  prompt?: boolean;
  /** Wraps long lines instead of scrolling them. */
  wrap?: boolean;
  /** Adds a button that turns wrapping on and off, starting from `wrap`. */
  wrapToggle?: boolean;
  /** Draws a thin scrollbar on the code. Off by default: it scrolls with no bar. */
  scrollbar?: boolean;
  /** Adds a button that saves the code as a file. A string is the name of the file. */
  download?: boolean | string;
  /** `streaming` while the code is still being written: it is followed to its end and the header says so. */
  status?: "streaming" | "complete";
  /** Called after the code has been copied. */
  onCopy?: (code: string) => void;
};

function Code({
  code,
  filename,
  language = "tsx",
  icon,
  maxLines,
  foldable = false,
  maxHeight,
  header,
  toolbar,
  footer,
  actions,
  copyLabel,
  variant = "panel",
  size = "default",
  lineNumbers = false,
  startLine = 1,
  highlightLines,
  diff,
  focusLines,
  copyAdded = false,
  prompt = false,
  wrap = false,
  wrapToggle = false,
  scrollbar = false,
  download = false,
  status,
  onCopy,
  className,
  "aria-label": label,
  ...props
}: CodeProps) {
  const messages = useMessages();
  const reduced = useReducedMotion() ?? false;
  const id = React.useId();
  const kind = language.toLowerCase().replace(/^\./, "");
  const name = languageName(kind);
  // ANSI escapes color the code and are not part of it: what is shown and copied has none.
  const raw = code.replace(/\n$/, "");
  const source = shown(raw, name);
  const plain = shown(code, name);
  const streaming = status === "streaming";
  const small = size === "sm";
  const lines = splitCodeLines(highlightCode(raw, name));
  const collapsible = maxLines !== undefined && maxLines > 0 && lines.length > maxLines;
  const [expanded, setExpanded] = React.useState(false);
  const open = !collapsible || expanded;
  const [folded, setFolded] = React.useState(false);
  const [wrapState, setWrapState] = React.useState<boolean>();
  const wrapped = wrapState ?? wrap;

  // What each line is: added, removed, marked, or a command that starts with a prompt.
  const kinds = (() => {
    const added = lineSet(diff?.added);
    const removed = lineSet(diff?.removed);
    const marked = lineSet(highlightLines);
    const text = source.split("\n");
    return text.map((line, at): LineKind => {
      const number = startLine + at;
      if (name === "diff") {
        if (/^(?:\+\+\+|---)/.test(line)) return undefined;
        return line.startsWith("+") ? "added" : line.startsWith("-") ? "removed" : undefined;
      }
      if (added.has(number)) return "added";
      if (removed.has(number)) return "removed";
      if (marked.has(number)) return "marked";
      if (prompt && line.trim() && !line.trimStart().startsWith("#")) {
        return /\\\s*$/.test(text[at - 1] ?? "") ? undefined : "command";
      }
      return undefined;
    });
  })();
  // A patch carries its own `+` and `-` in the text; a `diff` prop and a prompt draw theirs.
  const signOf = (entry: LineKind) =>
    entry === "command" || ((entry === "added" || entry === "removed") && name !== "diff")
      ? entry
      : undefined;
  const margin = kinds.some((entry) => signOf(entry));
  const focused = focusLines ? lineSet(focusLines) : undefined;

  // The lines that were added, as they would be written without the margin: a patch loses its `+`.
  const addedText = source
    .split("\n")
    .filter((_, at) => kinds[at] === "added")
    .map((line) => (name === "diff" ? line.slice(1) : line))
    .join("\n");

  // The outcome belongs to the text that was copied: other code has not been copied.
  const [copied, setCopied] = React.useState<{ code: string; ok: boolean }>();
  const copy = copied?.code === plain ? (copied.ok ? "done" : "failed") : "idle";
  const hold = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(hold.current), []);
  async function copyCode() {
    clearTimeout(hold.current);
    try {
      await navigator.clipboard.writeText(plain);
      setCopied({ code: plain, ok: true });
      onCopy?.(plain);
    } catch {
      setCopied({ code: plain, ok: false });
    }
    hold.current = setTimeout(() => setCopied(undefined), COPIED_MS);
  }

  const [addedCopy, setAddedCopy] = React.useState<{ text: string; ok: boolean }>();
  const addedState = addedCopy?.text === addedText ? (addedCopy.ok ? "done" : "failed") : "idle";
  React.useEffect(() => {
    if (!addedCopy) return;
    const timer = setTimeout(() => setAddedCopy(undefined), COPIED_MS);
    return () => clearTimeout(timer);
  }, [addedCopy]);
  async function copyAddedLines() {
    try {
      await navigator.clipboard.writeText(addedText);
      setAddedCopy({ text: addedText, ok: true });
      onCopy?.(addedText);
    } catch {
      setAddedCopy({ text: addedText, ok: false });
    }
  }

  function downloadCode() {
    const file =
      typeof download === "string" ? download : (filename ?? `code.${EXTENSION[name] ?? name}`);
    const url = URL.createObjectURL(new Blob([plain], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = file;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  // The source area follows its content on a spring, so opening, closing and new code all resize
  // smoothly. Until it is measured a cut block is clipped by CSS, so the server draws it cut.
  const pre = React.useRef<HTMLPreElement>(null);
  const height = useMotionValue<number | string>(
    collapsible ? `calc(${maxLines * 1.7}em + 1.5rem)` : "auto",
  );
  const measured = React.useRef(false);
  const live = React.useRef(streaming);
  React.useLayoutEffect(() => {
    live.current = streaming;
  });
  React.useLayoutEffect(() => {
    const node = pre.current;
    if (!node) return;
    let moving: ReturnType<typeof animate> | undefined;
    const measure = () => {
      let next = node.offsetHeight;
      if (!open && maxLines) {
        const style = getComputedStyle(node);
        const cut =
          maxLines * parseFloat(style.lineHeight) +
          parseFloat(style.paddingTop) +
          parseFloat(style.paddingBottom);
        next = Math.min(next, Math.round(cut));
      }
      moving?.stop();
      // The first measure, a stream (it grows every few milliseconds) and a reader who asked for
      // less motion get the height at once.
      if (!measured.current || reduced || live.current || typeof height.get() !== "number") {
        height.jump(next);
      } else moving = animate(height, next, SPRING_PANEL);
      measured.current = true;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      observer.disconnect();
      moving?.stop();
    };
  }, [open, maxLines, reduced, height]);

  // A stream is followed to its end, until the reader scrolls up to read.
  const following = React.useRef(true);
  const watchScroll = (event: React.UIEvent<HTMLPreElement>) => {
    const node = event.currentTarget;
    following.current = node.scrollHeight - node.scrollTop - node.clientHeight < 32;
  };
  React.useLayoutEffect(() => {
    const node = pre.current;
    if (status && node && following.current) node.scrollTop = node.scrollHeight;
  }, [source, status]);
  React.useEffect(() => {
    if (streaming) following.current = true;
  }, [streaming]);

  const still = { duration: 0 };
  const digits = String(startLine + lines.length - 1).length;
  const floating = header === false;
  const panel = variant === "panel";

  const controls = (
    <>
      {status ? (
        <span
          data-slot="code-status"
          role="status"
          className="flex items-center gap-1.5 pe-1.5 text-xs text-muted-foreground"
        >
          <Icon
            icon={streaming ? SpinnerIcon : CheckIcon}
            className={cn("size-3.5", streaming && "animate-spin motion-reduce:animate-none")}
          />
          {streaming ? messages.codeWriting : messages.codeReady}
        </span>
      ) : null}
      {actions}
      {copyAdded && addedText ? (
        <Hint
          label={messages.codeCopyAdded}
          control={<Button variant="ghost" size="icon-sm" onClick={copyAddedLines} />}
        >
          <Icon icon={addedState === "done" ? CheckIcon : AddSquareIcon} />
        </Hint>
      ) : null}
      {wrapToggle ? (
        <Hint
          label={messages.codeWrap}
          control={<Toggle size="sm" pressed={wrapped} onPressedChange={setWrapState} />}
        >
          <Icon icon={TextWrapIcon} />
        </Hint>
      ) : null}
      {download ? (
        <Hint
          label={messages.codeDownload}
          control={<Button variant="ghost" size="icon-sm" onClick={downloadCode} />}
        >
          <Icon icon={DownloadIcon} />
        </Hint>
      ) : null}
      <Hint
        label={copyLabel ?? messages.codeCopy}
        control={<Button variant="ghost" size="icon-sm" onClick={copyCode} />}
      >
        <Icon icon={copy === "done" ? CheckIcon : CopyIcon} />
      </Hint>
      {foldable ? (
        <Hint
          label={folded ? messages.codeUnfold : messages.codeFold}
          control={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-expanded={!folded}
              aria-controls={id}
              onClick={() => setFolded((value) => !value)}
            />
          }
        >
          <Icon
            icon={ChevronDownIcon}
            className={cn(
              "transition-transform motion-reduce:transition-none",
              !folded && "rotate-180",
            )}
          />
        </Hint>
      ) : null}
      <span role="status" className="sr-only">
        {addedState === "done"
          ? messages.codeCopiedAdded
          : copy === "done"
            ? messages.codeCopied
            : copy === "failed" || addedState === "failed"
              ? messages.codeCopyFailed
              : ""}
      </span>
    </>
  );

  return (
    <section
      data-slot="code"
      // A group, not the region a named section would be: a page holds many code blocks, and
      // landmarks must be told apart by name.
      role="group"
      data-variant={variant}
      data-size={size}
      aria-label={label ?? messages.codeLabel(filename ?? kind)}
      aria-busy={streaming || undefined}
      className={cn(
        "@container/code group/code relative w-full max-w-full min-w-0 overflow-hidden bg-muted text-start",
        panel
          ? // Concentric with the panel inside it, and square when the theme is: the extra 0.5rem (the padding) only
            // counts when the surface radius is above zero.
            "rounded-[calc(var(--ok-radius-surface)+min(var(--ok-radius-surface)*100,0.5rem))] p-2"
          : "rounded-(--ok-radius-surface)",
        className,
      )}
      {...props}
    >
      {floating ? (
        // The code is always LTR and starts at the start edge of the block, so the buttons stay at the
        // opposite edge whatever the direction of the page: in RTL they would otherwise cover the
        // first characters.
        <div
          dir="ltr"
          className={cn(
            "pointer-events-none absolute inset-x-0 z-10 flex justify-end",
            panel ? "top-3.5 px-3.5" : "top-1.5 px-1.5",
          )}
        >
          <div
            data-slot="code-actions"
            className={cn(
              "pointer-events-auto flex items-center gap-1 rounded-(--ok-radius-control) opacity-0 transition-opacity group-hover/code:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100",
              panel ? "bg-background" : "bg-muted",
            )}
          >
            {controls}
          </div>
        </div>
      ) : (
        <header
          data-slot="code-header"
          className={cn(
            "flex items-center justify-between gap-2",
            // The row is as tall as its buttons, with a little air; a taller one only pushes the code down.
            // A `header` of your own (tabs, a segmented control) starts at the panel's own edge, so it
            // lines up with the code under it; the default title is inset from it.
            panel ? ["min-h-7", header === undefined && "ps-2"] : "min-h-9 py-1 ps-3 pe-1",
            panel && !folded && "pb-1.5",
          )}
        >
          {header ?? (
            <div className="flex min-w-0 items-center gap-2 text-sm font-medium">
              {icon === false ? null : (
                <SourceIcon
                  source={icon ?? fileIconOf(filename, kind)}
                  className="size-4 shrink-0 text-muted-foreground"
                />
              )}
              <span className="grid min-w-0">
                <AnimatePresence initial={false}>
                  <motion.bdi
                    key={filename ?? ""}
                    className="col-start-1 row-start-1 truncate"
                    {...swapMotion({ reduced })}
                  >
                    {filename ?? messages.codeSource}
                  </motion.bdi>
                </AnimatePresence>
              </span>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <span
                dir="ltr"
                className="shrink-0 font-mono text-xs font-normal text-muted-foreground"
              >
                {kind}
              </span>
            </div>
          )}
          <div className="ms-auto flex shrink-0 items-center gap-1">{controls}</div>
        </header>
      )}
      {toolbar ? (
        <div data-slot="code-toolbar" hidden={folded} className={panel ? "pb-2" : "px-1.5 pt-1.5"}>
          {toolbar}
        </div>
      ) : null}
      <div
        data-slot="code-panel"
        hidden={folded}
        className={cn(
          "relative",
          panel && "overflow-hidden rounded-(--ok-radius-surface) bg-background",
        )}
      >
        <motion.div
          className={cn(
            "overflow-hidden",
            small ? "text-xs" : "text-[0.8125rem]",
            !open && "[mask-image:linear-gradient(to_bottom,black_calc(100%-3.5rem),transparent)]",
          )}
          style={{ height }}
        >
          <pre
            ref={pre}
            id={id}
            dir="ltr"
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls has to take the keyboard
            tabIndex={0}
            data-slot="code-source"
            style={maxHeight === undefined ? undefined : { maxHeight }}
            onScroll={status ? watchScroll : undefined}
            className={cn(
              "m-0 overflow-auto py-2.5 font-mono leading-[1.7] [font-variant-ligatures:none] [tab-size:2] ok-focus-ring focus-visible:-outline-offset-2",
              small ? "text-xs" : "text-[0.8125rem]",
              scrollbar && "ok-scrollbar",
              wrapped ? "wrap-anywhere whitespace-pre-wrap" : "whitespace-pre",
            )}
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.code
                // A stream is one piece of code that grows, not new code on every chunk.
                key={status ? "live" : source}
                className={cn("block", !wrapped && "w-max min-w-full")}
                style={
                  {
                    counterReset: `line ${startLine - 1}`,
                    "--ok-gutter": lineNumbers ? `${digits}ch` : "0px",
                    "--ok-lead": lineNumbers ? "0.75rem" : "0px",
                    "--ok-margin": margin ? "1.25rem" : "0px",
                  } as React.CSSProperties
                }
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: still }}
                transition={reduced ? still : { duration: DURATION.swapIn, ease: EASE_OUT }}
              >
                {lines.map((tokens, at) => {
                  const entry = kinds[at];
                  const sign = signOf(entry);
                  const dimmed = focused !== undefined && !focused.has(startLine + at);
                  return (
                    <span
                      // oxlint-disable-next-line react/no-array-index-key -- lines of one string, in order
                      key={at}
                      data-slot="code-line"
                      data-kind={entry}
                      data-dimmed={dimmed || undefined}
                      className={cn(
                        "relative block pe-3 ps-[calc(0.75rem+var(--ok-gutter)+var(--ok-lead)+var(--ok-margin))]",
                        lineNumbers &&
                          "[counter-increment:line] before:absolute before:top-0 before:start-3 before:w-(--ok-gutter) before:text-end before:text-muted-foreground before:tabular-nums before:select-none before:content-[counter(line)]",
                        entry && TINT[entry],
                        focused && DIM,
                        sign && [
                          SIGN[sign],
                          "after:absolute after:top-0 after:start-[calc(0.75rem+var(--ok-gutter)+var(--ok-lead))] after:select-none",
                        ],
                      )}
                    >
                      {sign && sign !== "command" ? (
                        <span className="sr-only select-none">
                          {sign === "added" ? messages.codeAdded : messages.codeRemoved}
                        </span>
                      ) : null}
                      {tokens.map((token, index) =>
                        token.kind ? (
                          // oxlint-disable-next-line react/no-array-index-key -- runs of one line, in order
                          <span key={index} className={TOKEN[token.kind]}>
                            {token.value}
                          </span>
                        ) : (
                          token.value
                        ),
                      )}
                      {at < lines.length - 1 ? "\n" : null}
                    </span>
                  );
                })}
              </motion.code>
            </AnimatePresence>
          </pre>
        </motion.div>
        {collapsible ? (
          // A pill over the faded end of the source while it is cut, and under it once it is open.
          <div
            className={cn(
              "flex justify-center",
              expanded ? "pb-3" : "pointer-events-none absolute inset-x-0 bottom-3",
            )}
          >
            <Button
              variant="secondary"
              size="sm"
              aria-expanded={expanded}
              aria-controls={id}
              className="pointer-events-auto"
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? messages.codeShowLess : messages.codeShowAll(lines.length)}
              <Icon
                icon={ChevronDownIcon}
                className={cn(
                  "transition-transform motion-reduce:transition-none",
                  expanded && "rotate-180",
                )}
              />
            </Button>
          </div>
        ) : null}
      </div>
      {footer ? (
        <div data-slot="code-footer" hidden={folded} className={panel ? "pt-1.5" : "px-3 pb-3"}>
          {footer}
        </div>
      ) : null}
    </section>
  );
}

export { Code };
export type { CodeProps, CodeLineRange };
