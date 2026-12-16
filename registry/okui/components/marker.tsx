// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { SourceIcon, type IconSource } from "@/components/okui/icon";
import { TONE as STATUS } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

// A line in the middle of a conversation that is not a message: a day, "new messages", "you
// switched model", "the connection came back". It can be a quiet note, a note on a soft fill, or a
// divider with words in it. What it says is yours, in the page's language: it has no words of its own.

type MarkerTone = "default" | "success" | "warning" | "destructive";

type MarkerProps = Omit<React.ComponentProps<"div">, "children"> & {
  children?: React.ReactNode;
  /** `default` is a quiet line of text, `soft` the same on a soft fill, `separator` a divider with the words in it. */
  variant?: "default" | "soft" | "separator";
  /** Colors the icon: `success`, `warning` or `destructive`. The words still say what it means. */
  tone?: MarkerTone;
  /** An OKUI icon, or your own element, before the words. Not drawn in a separator. */
  icon?: IconSource;
  /** Announces it when it appears, as a status. For a marker added while people are reading, such as "Reconnected". */
  live?: boolean;
  /** Where it sits in the line: the start, the middle (default) or the end, in the writing direction. */
  align?: "start" | "center" | "end";
};

const TONE: Record<MarkerTone, string> = {
  default: "",
  success: STATUS.success.ink,
  warning: STATUS.warning.ink,
  destructive: STATUS.destructive.ink,
};

const LINE = "block h-px bg-border forced-colors:bg-[CanvasText]";

const JUSTIFY = { start: "justify-start", center: "justify-center", end: "justify-end" } as const;

/**
 * A marker in a conversation. It carries words, and an icon if you give one. It is read in place
 * like any text, unless `live`, which announces it as a status when it is added.
 */
function Marker({
  variant = "default",
  tone = "default",
  icon,
  live = false,
  align = "center",
  className,
  children,
  ...props
}: MarkerProps) {
  const role = live ? "status" : undefined;
  if (variant === "separator") {
    return (
      <div
        data-slot="marker"
        data-variant={variant}
        role={role}
        className={cn(
          "ok-text flex w-full min-w-0 items-center gap-3 text-sm text-muted-foreground",
          className,
        )}
        {...props}
      >
        {/* The lines are drawn here and not by Separator, which no other item may depend on. */}
        <span
          aria-hidden
          className={cn(LINE, align === "start" ? "w-6 shrink-0" : "min-w-0 flex-1")}
        />
        <span dir="auto" className="min-w-0 shrink-0">
          {children}
        </span>
        <span
          aria-hidden
          className={cn(LINE, align === "end" ? "w-6 shrink-0" : "min-w-0 flex-1")}
        />
      </div>
    );
  }
  const body = (
    <>
      {icon ? (
        <SourceIcon source={icon} aria-hidden className={cn("size-3.5 shrink-0", TONE[tone])} />
      ) : null}
      <span dir="auto" className="min-w-0">
        {children}
      </span>
    </>
  );
  return (
    <div
      data-slot="marker"
      data-variant={variant}
      data-tone={tone === "default" ? undefined : tone}
      role={role}
      className={cn(
        "ok-text flex w-full min-w-0 text-sm text-muted-foreground",
        JUSTIFY[align],
        className,
      )}
      {...props}
    >
      {variant === "soft" ? (
        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-(--ok-radius-control) bg-(--ok-fill-2) px-2.5 py-1 text-xs forced-colors:border">
          {body}
        </span>
      ) : (
        <span className="inline-flex min-w-0 items-center gap-1.5">{body}</span>
      )}
    </div>
  );
}

export { Marker };
export type { MarkerProps, MarkerTone };
