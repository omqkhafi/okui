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
import { type OkuiIconProps } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { CloseCircleIcon } from "@/lib/okui/icons/close-circle";
import { WrenchIcon } from "@/lib/okui/icons/wrench";
import { cn } from "@/lib/utils";

// A call the model makes to a tool, from what it sent to what came back. One line says which tool
// and where the call stands, in words; it opens to the input, the output or the error. It does not
// run anything and is tied to no SDK: you tell it the state. It is a Trace line, so it reads like a
// thought, a source or a command.

/**
 * Where a call stands. `pending`: not started, such as while the input is still being written.
 * `approval`: waiting for a person to allow it. `running`. `done`. `error`: it ran and failed.
 * `denied`: the person said no, so it never ran.
 */
type ToolState = "pending" | "approval" | "running" | "done" | "error" | "denied";

/** Text shows as it is, anything else as indented JSON. A value that cannot be written is `""`. */
function toolText(value: unknown): { code: string; language: string } {
  if (typeof value === "string") return { code: value, language: "text" };
  try {
    return { code: JSON.stringify(value, null, 2) ?? String(value), language: "json" };
  } catch {
    return { code: String(value), language: "text" };
  }
}

type ToolProps = Omit<React.ComponentProps<"div">, "title" | "children"> &
  Pick<TraceCollapsibleProps, "open" | "defaultOpen" | "onOpenChange"> & {
    /** The tool's own name, such as `search_files`. It is shown as written and always left to right. */
    name: string;
    /** Where the call stands. The title says it in words; the icon and the shimmer only echo it. */
    state: ToolState;
    /** Replaces the whole title, for a sentence of your own such as "Searched 12 files". */
    title?: React.ReactNode;
    /** After the title, such as how long it took or how many results. */
    description?: React.ReactNode;
    /** The icon of a finished call. Defaults to a wrench. */
    icon?: OkuiIconProps["icon"];
    /** What the model sent. Text shows as it is, any other value as JSON. */
    input?: unknown;
    /** What came back. Text shows as it is, an element is drawn as it is, any other value as JSON. */
    output?: unknown;
    /** Why it failed. */
    error?: string;
    /** More detail under the output. */
    children?: React.ReactNode;
  };

const SECTION = "flex min-w-0 flex-col gap-1";
const LABEL = "ok-text text-xs font-medium text-muted-foreground";

function ToolSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={SECTION}>
      <p className={LABEL}>{label}</p>
      {children}
    </div>
  );
}

function ToolCode({ value, tone }: { value: unknown; tone?: "error" }) {
  const { code, language } = toolText(value);
  return (
    <Code
      code={code}
      language={language}
      header={false}
      variant="soft"
      size="sm"
      maxHeight={240}
      wrap
      className={cn(tone === "error" && "text-destructive")}
    />
  );
}

/**
 * One tool call. Say which tool with `name`, where it stands with `state`, and give what you have:
 * `input`, then `output` or `error`. The line opens while it runs and when it fails, and folds once
 * it is done; the reader's choice stays. With nothing to show it is a plain line.
 */
function Tool({
  name,
  state,
  title,
  description,
  icon,
  input,
  output,
  error,
  children,
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...props
}: ToolProps) {
  const messages = useMessages();
  const phrase = messages.tool[state];
  const detail =
    input !== undefined ||
    output !== undefined ||
    Boolean(error) ||
    React.Children.count(children) > 0;
  const status =
    state === "running"
      ? "running"
      : state === "error"
        ? "error"
        : state === "pending" || state === "approval"
          ? "pending"
          : undefined;
  const written = title ?? (
    <>
      {phrase}{" "}
      <bdi dir="ltr" className="font-mono text-[0.9em]">
        {name}
      </bdi>
    </>
  );
  const line = (
    <TraceLine status={status}>
      {state === "done" ? (
        <TraceIcon icon={icon ?? WrenchIcon} />
      ) : state === "denied" ? (
        <TraceIcon icon={CloseCircleIcon} />
      ) : (
        <TraceIcon />
      )}
      <TraceTitle>{written}</TraceTitle>
      {description ? <TraceDescription>{description}</TraceDescription> : null}
    </TraceLine>
  );
  return (
    <div data-slot="tool" data-state={state} className={cn("min-w-0", className)} {...props}>
      <Trace>
        <TraceItem>
          {detail ? (
            <TraceCollapsible
              running={state === "running"}
              open={open}
              defaultOpen={defaultOpen ?? state === "error"}
              onOpenChange={onOpenChange}
            >
              <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <div className="flex flex-col gap-3">
                  {input !== undefined ? (
                    <ToolSection label={messages.tool.inputLabel}>
                      <ToolCode value={input} />
                    </ToolSection>
                  ) : null}
                  {output !== undefined ? (
                    <ToolSection label={messages.tool.outputLabel}>
                      {React.isValidElement(output) ? output : <ToolCode value={output} />}
                    </ToolSection>
                  ) : null}
                  {error ? (
                    <ToolSection label={messages.tool.errorLabel}>
                      <ToolCode value={error} tone="error" />
                    </ToolSection>
                  ) : null}
                  {children}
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

export { Tool, toolText };
export type { ToolProps, ToolState };
