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
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { highlightCode, type CodeTokenKind } from "@/lib/okui/code-highlight";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { FileCodeIcon } from "@/lib/okui/icons/file-code";
import { swapMotion } from "@/lib/okui/micro";
import { DURATION, EASE_OUT, SPRING_PANEL } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

// Source code with a header that names it and copies it. A long source can be cut to a few lines
// that open in place. The code is always left to right, whatever the direction of the page.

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
};

/** How long the check stands for a copy that worked. */
const COPIED_MS = 1500;

type CodeBlockProps = Omit<React.ComponentProps<"section">, "children" | "onCopy"> & {
  /** Shown, and copied by the button. */
  code: string;
  /** The name in the header. Without one the header says "Source code". */
  filename?: string;
  /** Named in the header and used to color the source. `text` leaves it plain. */
  language?: string;
  /** Cuts a longer source to this many lines, with a button that shows the rest. */
  maxLines?: number;
  /** Takes the place of the file name, for tabs of your own. */
  header?: React.ReactNode;
  /** A row between the header and the source. */
  toolbar?: React.ReactNode;
  /** Controls before the copy button. */
  actions?: React.ReactNode;
  /** What the copy button says in place of "Copy code", such as what it copies. */
  copyLabel?: string;
  /** `outline` has an edge around it; `soft` is a muted fill with none. */
  variant?: "outline" | "soft";
  /** Wraps long lines instead of scrolling them. */
  wrap?: boolean;
  /** Called after the code has been copied. */
  onCopy?: (code: string) => void;
};

function CodeBlock({
  code,
  filename,
  language = "tsx",
  maxLines,
  header,
  toolbar,
  actions,
  copyLabel,
  variant = "outline",
  wrap = false,
  onCopy,
  className,
  "aria-label": label,
  ...props
}: CodeBlockProps) {
  const messages = useMessages();
  const reduced = useReducedMotion() ?? false;
  const id = React.useId();
  const kind = language.toLowerCase().replace(/^\./, "");
  const source = code.replace(/\n$/, "");
  const lines = source.split("\n").length;
  const collapsible = maxLines !== undefined && maxLines > 0 && lines > maxLines;
  const [expanded, setExpanded] = React.useState(false);
  const open = !collapsible || expanded;

  // The outcome belongs to the text that was copied: other code has not been copied.
  const [copied, setCopied] = React.useState<{ code: string; ok: boolean }>();
  const copy = copied?.code === code ? (copied.ok ? "done" : "failed") : "idle";
  const hold = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(hold.current), []);
  async function copyCode() {
    clearTimeout(hold.current);
    try {
      await navigator.clipboard.writeText(code);
      setCopied({ code, ok: true });
      onCopy?.(code);
    } catch {
      setCopied({ code, ok: false });
    }
    hold.current = setTimeout(() => setCopied(undefined), COPIED_MS);
  }

  // The source area follows its content on a spring, so opening, closing and new code all resize
  // smoothly. Until it is measured a cut block is clipped by CSS, so the server draws it cut.
  const pre = React.useRef<HTMLPreElement>(null);
  const height = useMotionValue<number | string>(
    collapsible ? `calc(${maxLines * 1.7}em + 1.5rem)` : "auto",
  );
  const measured = React.useRef(false);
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
      // The first measure and a reader who asked for less motion get the height at once.
      if (!measured.current || reduced || typeof height.get() !== "number") height.jump(next);
      else moving = animate(height, next, SPRING_PANEL);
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

  const still = { duration: 0 };

  return (
    <section
      data-slot="code-block"
      data-variant={variant}
      aria-label={label ?? messages.codeLabel(filename ?? kind)}
      className={cn(
        "@container/code w-full max-w-full min-w-0 overflow-hidden rounded-(--ok-radius-surface) text-start",
        variant === "soft" ? "bg-muted" : "border border-border bg-card",
        className,
      )}
      {...props}
    >
      <header
        data-slot="code-block-header"
        className={cn(
          "flex min-h-11 items-center justify-between gap-2 py-1.5 ps-3 pe-1.5",
          variant === "outline" && "border-b border-border",
        )}
      >
        {header ?? (
          <div className="flex min-w-0 items-center gap-2 text-sm font-medium">
            <Icon icon={FileCodeIcon} className="size-4 shrink-0 text-muted-foreground" />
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
        <div className="ms-auto flex shrink-0 items-center gap-1">
          {actions}
          <Button
            variant="ghost"
            size="sm"
            aria-label={copyLabel ?? messages.codeCopy}
            onClick={copyCode}
          >
            <Icon icon={copy === "done" ? CheckIcon : CopyIcon} />
            {/* In a narrow block the icon stands alone. */}
            <span aria-hidden="true" className="hidden @md/code:inline">
              {copyLabel ?? messages.codeCopy}
            </span>
          </Button>
          <span role="status" className="sr-only">
            {copy === "done"
              ? messages.codeCopied
              : copy === "failed"
                ? messages.codeCopyFailed
                : ""}
          </span>
        </div>
      </header>
      {toolbar ? (
        <div data-slot="code-block-toolbar" className="px-1.5 pt-1.5">
          {toolbar}
        </div>
      ) : null}
      <motion.div className="overflow-hidden text-[0.8125rem]" style={{ height }}>
        <pre
          ref={pre}
          id={id}
          dir="ltr"
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls has to take the keyboard
          tabIndex={0}
          data-slot="code-block-source"
          className={cn(
            "m-0 overflow-auto p-3 font-mono text-[0.8125rem] leading-[1.7] [font-variant-ligatures:none] [tab-size:2] ok-focus-ring focus-visible:-outline-offset-2",
            wrap ? "wrap-anywhere whitespace-pre-wrap" : "whitespace-pre",
          )}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.code
              key={source}
              className="block"
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: still }}
              transition={reduced ? still : { duration: DURATION.swapIn, ease: EASE_OUT }}
            >
              {highlightCode(source, kind).map((token, at) =>
                token.kind ? (
                  // oxlint-disable-next-line react/no-array-index-key -- runs of one string, in order
                  <span key={at} className={TOKEN[token.kind]}>
                    {token.value}
                  </span>
                ) : (
                  token.value
                ),
              )}
            </motion.code>
          </AnimatePresence>
        </pre>
      </motion.div>
      {collapsible ? (
        <Button
          variant="ghost"
          size="sm"
          fullWidth
          aria-expanded={expanded}
          aria-controls={id}
          className={cn(
            "rounded-none aria-expanded:bg-transparent",
            variant === "outline" && "border-t border-border",
          )}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? messages.codeShowLess : messages.codeShowAll(lines)}
          <Icon
            icon={ChevronDownIcon}
            className={cn(
              "transition-transform motion-reduce:transition-none",
              expanded && "rotate-180",
            )}
          />
        </Button>
      ) : null}
    </section>
  );
}

export { CodeBlock };
export type { CodeBlockProps };
