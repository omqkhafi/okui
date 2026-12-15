// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Code } from "@/components/okui/code";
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
import { TerminalIcon } from "@/lib/okui/icons/terminal";
import { cn } from "@/lib/utils";

// A shell command an agent ran, and what it wrote. One line says what ran and how it ended; it
// opens to the output once there is some, follows the end of it while it arrives, and folds when it
// is done, except for a command that failed. The output may carry ANSI colors. It runs nothing: you
// pass the text as it comes and the exit code when it ends. It is a Trace line.

type TerminalProps = Omit<React.ComponentProps<"div">, "title" | "children"> &
  Pick<TraceCollapsibleProps, "open" | "defaultOpen" | "onOpenChange"> & {
    /** The command as it was typed. Shown as written, always left to right. */
    command: string;
    /** What it wrote so far, with ANSI colors if it has them. Pass nothing until it writes. */
    output?: string;
    /** The command is still running. The title shimmers and the output follows its end. */
    running?: boolean;
    /** How it ended. Not 0 is a failure. Without it a finished command says nothing about it. */
    exitCode?: number;
    /** Replaces the title, such as "Installed the packages". */
    title?: React.ReactNode;
    /** The tallest the output grows before it scrolls, in pixels. Default 280. */
    maxHeight?: number;
  };

/**
 * One command and its output. Pass `command`, `running` while it works, the `output` as it arrives,
 * and the `exitCode` when it ends. It is a plain line until there is output, then a line that opens:
 * open while it runs, folded when it is done, open again for a failure. The reader's choice stays.
 */
function Terminal({
  command,
  output,
  running = false,
  exitCode,
  title,
  maxHeight = 280,
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...props
}: TerminalProps) {
  const messages = useMessages();
  const failed = !running && exitCode !== undefined && exitCode !== 0;
  const phrase = running
    ? messages.terminal.running
    : failed
      ? messages.terminal.error
      : messages.terminal.done;
  const text = output !== undefined && output !== "";
  const written = title ?? (
    <>
      {phrase}{" "}
      <bdi dir="ltr" className="font-mono text-[0.9em]">
        {command}
      </bdi>
    </>
  );
  const ended = !running && exitCode !== undefined;
  const line = (
    <TraceLine status={running ? "running" : failed ? "error" : undefined}>
      {running || failed ? <TraceIcon /> : <TraceIcon icon={TerminalIcon} />}
      <TraceTitle>{written}</TraceTitle>
      {ended ? (
        <TraceDescription>{messages.terminal.exit(String(exitCode))}</TraceDescription>
      ) : !running && !text ? (
        <TraceDescription>{messages.terminal.noOutput}</TraceDescription>
      ) : null}
    </TraceLine>
  );
  return (
    <div
      data-slot="terminal"
      data-state={running ? "running" : failed ? "error" : "done"}
      className={cn("min-w-0", className)}
      {...props}
    >
      <Trace>
        <TraceItem>
          {text ? (
            <TraceCollapsible
              running={running}
              open={open}
              defaultOpen={defaultOpen ?? failed}
              onOpenChange={onOpenChange}
            >
              <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <div className="flex flex-col gap-1.5">
                  <p
                    dir="ltr"
                    className="ok-text m-0 font-mono text-xs break-all text-muted-foreground"
                  >
                    $ {command}
                  </p>
                  <Code
                    code={output}
                    language="ansi"
                    header={false}
                    variant="soft"
                    size="sm"
                    maxHeight={maxHeight}
                    status={running ? "streaming" : "complete"}
                    wrap
                  />
                </div>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          ) : (
            <span className="inline-flex px-2 py-0.5">{line}</span>
          )}
        </TraceItem>
      </Trace>
    </div>
  );
}

export { Terminal };
export type { TerminalProps };
