// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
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
  type TraceCollapsibleProps,
} from "@/components/okui/trace";
import { useMessages } from "@/hooks/okui/use-messages";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { parseStack, type StackFrame } from "@/lib/okui/stack-trace";
import { cn } from "@/lib/utils";

// An error and where it came from: one line with the error's name and message that opens to the
// frames of its stack. The frames of your own code are plain, the ones from packages, the runtime and
// the bundler are folded into one line each ("Show 6 library frames"), and a frame can lead to its
// file and line. It reads text and runs nothing: you pass the `stack` an error carries.

type StackTraceProps = Omit<React.ComponentProps<"div">, "title" | "children"> &
  Pick<TraceCollapsibleProps, "open" | "defaultOpen" | "onOpenChange"> & {
    /** The `stack` of an error, with its first line, or the error itself. */
    error: string | { name?: string; message?: string; stack?: string };
    /** The address a frame leads to, such as an editor link. A frame with none is plain text. */
    frameHref?: (frame: StackFrame) => string | undefined;
    /** Called when a frame is pressed, such as to open the file. Used when `frameHref` gives none. */
    onFrameClick?: (frame: StackFrame) => void;
    /** Which frames are not yours. By default packages, the runtime and the bundler. */
    internal?: (frame: StackFrame) => boolean;
    /** Folds runs of frames that are not yours. On by default; off lists every frame. */
    foldInternal?: boolean;
  };

const FRAME = "flex min-w-0 flex-wrap items-baseline gap-x-2 text-xs leading-5";

function place(frame: StackFrame) {
  if (!frame.file) return "";
  if (frame.line === undefined) return frame.file;
  return `${frame.file}:${frame.line}${frame.column === undefined ? "" : `:${frame.column}`}`;
}

function Frame({
  frame,
  frameHref,
  onFrameClick,
}: Pick<StackTraceProps, "frameHref" | "onFrameClick"> & { frame: StackFrame }) {
  const href = frame.line !== undefined && !frame.internal ? frameHref?.(frame) : undefined;
  const press = frame.line !== undefined && !frame.internal ? onFrameClick : undefined;
  const text = place(frame) || frame.raw;
  const style = cn(
    "h-auto min-w-0 px-1 py-0 font-mono text-xs font-normal break-all whitespace-normal",
  );
  return (
    <li
      data-slot="stack-frame"
      data-internal={frame.internal ? "" : undefined}
      dir="ltr"
      className={cn(
        FRAME,
        "font-mono",
        frame.internal ? "text-muted-foreground/70" : "text-foreground",
      )}
    >
      {frame.fn ? <span className="min-w-0 break-all">{frame.fn}</span> : null}
      {href ? (
        <Button
          variant="ghost"
          size="xs"
          agentConfirm={false}
          className={cn(style, "text-muted-foreground hover:text-foreground")}
          render={<a href={href} />}
        >
          {text}
        </Button>
      ) : press ? (
        <Button
          variant="ghost"
          size="xs"
          agentConfirm={false}
          className={cn(style, "text-muted-foreground hover:text-foreground")}
          onClick={() => press(frame)}
        >
          {text}
        </Button>
      ) : (
        <span className="min-w-0 break-all text-muted-foreground">{text}</span>
      )}
    </li>
  );
}

// A run of frames that are not yours, folded into one line that opens them.
function Run({
  frames,
  ...rest
}: Pick<StackTraceProps, "frameHref" | "onFrameClick"> & { frames: StackFrame[] }) {
  const messages = useMessages();
  const [open, setOpen] = React.useState(false);
  const label = open
    ? messages.stackTrace.hideInternal(frames.length)
    : messages.stackTrace.showInternal(frames.length);
  return (
    <li data-slot="stack-run" className="flex flex-col gap-0.5">
      <Button
        variant="ghost"
        size="xs"
        agentConfirm={false}
        aria-expanded={open}
        className="h-auto w-auto max-w-full min-w-0 justify-start px-1 py-0 text-xs font-normal text-muted-foreground"
        onClick={() => setOpen((value) => !value)}
      >
        {label}
      </Button>
      {open ? (
        <ol className="m-0 flex list-none flex-col gap-0.5 p-0 ps-3">
          {frames.map((frame, at) => (
            <Frame key={`${at}-${frame.raw}`} frame={frame} {...rest} />
          ))}
        </ol>
      ) : null}
    </li>
  );
}

/**
 * An error and its stack. Pass the `error`, or its `stack` text. It is a line with the error's name
 * and message, closed until the reader opens it, and the frames inside: yours in full, the ones from
 * libraries folded, each one a link or a button when you give `frameHref` or `onFrameClick`.
 */
function StackTrace({
  error,
  frameHref,
  onFrameClick,
  internal,
  foldInternal = true,
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...props
}: StackTraceProps) {
  const messages = useMessages();
  const text = typeof error === "string" ? error : (error.stack ?? "");
  const parsed = React.useMemo(() => parseStack(text, internal), [text, internal]);
  const name = typeof error === "string" ? parsed.name : (error.name ?? parsed.name);
  const message = typeof error === "string" ? parsed.message : (error.message ?? parsed.message);
  const first = message.split("\n")[0] ?? "";
  const written = name ? `${name}: ${first}` : first;
  const raw = typeof error === "string" ? error : text || written;

  // Runs of frames that are not yours fold; with none of yours, nothing hides what there is.
  const fold = foldInternal && parsed.frames.some((frame) => !frame.internal);
  const rows: Array<StackFrame | StackFrame[]> = [];
  for (const frame of parsed.frames) {
    const last = rows[rows.length - 1];
    if (fold && frame.internal) {
      if (Array.isArray(last)) last.push(frame);
      else rows.push([frame]);
    } else rows.push(frame);
  }

  const [copied, setCopied] = React.useState<"done" | "failed">();
  const hold = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(hold.current), []);
  async function copy() {
    clearTimeout(hold.current);
    try {
      await navigator.clipboard.writeText(raw);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
    hold.current = setTimeout(() => setCopied(undefined), 2000);
  }

  const line = (
    <TraceLine status="error">
      <TraceIcon />
      <TraceTitle>
        <span className="sr-only">{messages.stackTrace.error}: </span>
        <bdi dir="auto">{written}</bdi>
      </TraceTitle>
      {parsed.frames.length > 0 ? (
        <TraceDescription>{messages.stackTrace.frames(parsed.frames.length)}</TraceDescription>
      ) : null}
    </TraceLine>
  );
  const more = message.includes("\n");
  return (
    <div data-slot="stack-trace" className={cn("min-w-0", className)} {...props}>
      <Trace>
        <TraceItem>
          <TraceCollapsible open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
            <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <div className="flex flex-col gap-2">
                {more ? (
                  <p
                    dir="auto"
                    className="ok-text m-0 text-sm leading-6 whitespace-pre-wrap text-muted-foreground"
                  >
                    {message}
                  </p>
                ) : null}
                {parsed.frames.length > 0 ? (
                  <ol className="m-0 flex list-none flex-col gap-0.5 p-0">
                    {rows.map((row, at) =>
                      Array.isArray(row) ? (
                        <Run
                          key={`run-${at}`}
                          frames={row}
                          frameHref={frameHref}
                          onFrameClick={onFrameClick}
                        />
                      ) : (
                        <Frame
                          key={`${at}-${row.raw}`}
                          frame={row}
                          frameHref={frameHref}
                          onFrameClick={onFrameClick}
                        />
                      ),
                    )}
                  </ol>
                ) : (
                  <p className="ok-text m-0 text-sm text-muted-foreground">
                    {messages.stackTrace.noFrames}
                  </p>
                )}
                <div>
                  <Button
                    variant="ghost"
                    size="xs"
                    agentConfirm={false}
                    onClick={copy}
                    className="text-muted-foreground"
                  >
                    <Icon
                      icon={copied === "done" ? CheckIcon : CopyIcon}
                      aria-hidden
                      className="size-3.5"
                    />
                    {copied === "done"
                      ? messages.stackTrace.copied
                      : copied === "failed"
                        ? messages.stackTrace.copyFailed
                        : messages.stackTrace.copy}
                  </Button>
                </div>
              </div>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        </TraceItem>
      </Trace>
    </div>
  );
}

export { StackTrace };
export type { StackTraceProps };
