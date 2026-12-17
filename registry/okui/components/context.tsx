// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Meter } from "@/components/okui/meter";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";
import { useFieldSize } from "@/hooks/okui/use-field-size";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { BUTTON_SIZE, controlBelow, type ControlSize } from "@/lib/okui/control";
import { TONE } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

// How much of a model's context window a conversation has used. A small ring or bar with the
// percentage, which opens a panel with the tokens used out of the window and where they went:
// input, output, reasoning and the cache. It measures nothing: you pass the numbers the model
// reported, in tokens.
//
// Flat, and a chip: the trigger is a ghost Button on the control ladder, at the rung `size` says, or
// two rungs below the field it sits in (a Prompt Input's footer), or `sm`. The ring reads the icon
// size of its rung, so it is the size of an icon at every rung. The tone of the share is the status
// recipe's: ink for the ring, fill for the bar. No shadow: the panel is a popover and draws its own.

type ContextUsage = {
  input?: number;
  output?: number;
  reasoning?: number;
  /** Input read from the cache. */
  cachedInput?: number;
  /** Input written to the cache. */
  cacheWrite?: number;
};

type ContextProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Tokens in the window now. */
  used: number;
  /** The size of the window, in tokens. */
  limit: number;
  /** Where the tokens went. Only the parts you give are listed. */
  usage?: ContextUsage;
  /** What it has cost so far, written as you want it shown. It is not formatted here. */
  cost?: React.ReactNode;
  /** `ring` (default) is a small circle with the percentage; `bar` is a thin bar with it. */
  variant?: "ring" | "bar";
  /** Opens the panel when the pointer rests on the trigger. Pressing it always opens it. */
  openOnHover?: boolean;
  /**
   * The rung of the control ladder the trigger is drawn at. Inside a Prompt Input it is two rungs
   * below the field's, and anywhere else `sm`.
   */
  size?: ControlSize;
};

type Level = "default" | "warning" | "destructive";

// The share where it turns to a warning and where it turns to an error. The words say it as well:
// the percentage is always written, so color is never the only sign.
const WARN = 70;
const ALERT = 90;

const level = (percent: number): Level =>
  percent >= ALERT ? "destructive" : percent >= WARN ? "warning" : "default";

// The ring is drawn in the ink of its tone (`stroke-current`), the bar in its fill.
const INK: Record<Level, string> = {
  default: "text-primary",
  warning: TONE.warning.ink,
  destructive: TONE.destructive.ink,
};

const FILL: Record<Level, string> = {
  default: "bg-primary",
  warning: TONE.warning.fill,
  destructive: TONE.destructive.fill,
};

// The trigger of a chip outside a field is a small button.
const STANDALONE: ControlSize = "sm";

function Ring({ percent, tone }: { percent: number; tone: Level }) {
  // `pathLength` makes the dash arithmetic percent, whatever the radius is.
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={cn("shrink-0 -rotate-90", INK[tone])}>
      <circle cx="10" cy="10" r="8" fill="none" strokeWidth="3" className="stroke-(--ok-fill-3)" />
      <circle
        cx="10"
        cy="10"
        r="8"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${Math.min(100, Math.max(0, percent))} 100`}
        className="stroke-current transition-[stroke-dasharray] duration-(--ok-dur-slower) ease-(--ok-ease-out) motion-reduce:transition-none forced-colors:stroke-[Highlight]"
      />
    </svg>
  );
}

function Bar({ percent, tone }: { percent: number; tone: Level }) {
  return (
    <span
      aria-hidden
      className="relative block h-1.5 w-12 shrink-0 overflow-hidden rounded-(--ok-radius-control) bg-(--ok-fill-3) forced-colors:border forced-colors:border-[CanvasText]"
    >
      <span
        className={cn(
          "block h-full rounded-(--ok-radius-control) transition-[width] duration-(--ok-dur-slower) ease-(--ok-ease-out) motion-reduce:transition-none forced-colors:bg-[Highlight]",
          FILL[tone],
        )}
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </span>
  );
}

/**
 * The share of the context window in use, as a ring or a bar with its percentage, and a panel with
 * the numbers. Pass `used` and `limit` in tokens, and `usage` for where they went. The percentage
 * turns to a warning at 70% and to an error at 90%, and is always written.
 */
function Context({
  used,
  limit,
  usage,
  cost,
  variant = "ring",
  openOnHover = false,
  size,
  className,
  ...props
}: ContextProps) {
  const messages = useMessages();
  const field = useFieldSize();
  const rung = size ?? (field ? controlBelow(field) : STANDALONE);
  const locale = useLocale();
  const latin = `${locale}-u-nu-latn`;
  const compact = new Intl.NumberFormat(latin, { notation: "compact", maximumFractionDigits: 1 });
  const whole = new Intl.NumberFormat(latin);
  const raw = limit > 0 ? (used / limit) * 100 : 0;
  const percent = Math.round(Number.isFinite(raw) ? Math.max(0, raw) : 0);
  const tone = level(percent);
  const shown = `${whole.format(percent)}%`;
  const remaining = Math.max(0, limit - used);
  const rows: Array<[string, number]> = [];
  if (usage?.input !== undefined) rows.push([messages.context.input, usage.input]);
  if (usage?.output !== undefined) rows.push([messages.context.output, usage.output]);
  if (usage?.reasoning !== undefined) rows.push([messages.context.reasoning, usage.reasoning]);
  if (usage?.cachedInput !== undefined)
    rows.push([messages.context.cachedInput, usage.cachedInput]);
  if (usage?.cacheWrite !== undefined) rows.push([messages.context.cacheWrite, usage.cacheWrite]);
  const hasCost = cost !== undefined && cost !== null && cost !== false;
  return (
    <div data-slot="context" data-level={tone} className={cn("inline-flex", className)} {...props}>
      <Popover openOnHover={openOnHover} delay={200} closeDelay={150}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              size={BUTTON_SIZE[rung].text}
              agentConfirm={false}
              aria-label={messages.context.label(shown)}
              className="text-muted-foreground tabular-nums"
            />
          }
        >
          {variant === "bar" ? (
            <Bar percent={percent} tone={tone} />
          ) : (
            <Ring percent={percent} tone={tone} />
          )}
          <span aria-hidden>{shown}</span>
        </PopoverTrigger>
        <PopoverContent className="w-72" align="end">
          <PopoverHeader>
            <PopoverTitle>{messages.context.title}</PopoverTitle>
            <PopoverDescription>
              {messages.context.of(compact.format(used), compact.format(limit))}
            </PopoverDescription>
          </PopoverHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Meter
                aria-label={messages.context.title}
                value={Math.min(100, percent)}
                tone={tone}
                size="sm"
              />
              <div className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground tabular-nums">
                <span>{messages.context.usedShare(shown)}</span>
                <span>
                  {remaining > 0
                    ? messages.context.left(compact.format(remaining))
                    : messages.context.full}
                </span>
              </div>
            </div>
            {rows.length > 0 || hasCost ? (
              <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 text-sm">
                {rows.map(([name, value]) => (
                  <React.Fragment key={name}>
                    <dt className="text-muted-foreground">{name}</dt>
                    <dd className="m-0 text-end tabular-nums">{whole.format(value)}</dd>
                  </React.Fragment>
                ))}
                {hasCost ? (
                  <>
                    <dt className="text-muted-foreground">{messages.context.cost}</dt>
                    <dd className="m-0 text-end tabular-nums" dir="ltr">
                      {cost}
                    </dd>
                  </>
                ) : null}
              </dl>
            ) : null}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export { Context };
export type { ContextProps, ContextUsage };
