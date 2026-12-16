// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { useCountdown, type CountdownController } from "@/hooks/okui/use-countdown";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  normalizeUnits,
  pad,
  splitSeconds,
  toDuration,
  toEpoch,
  trimLeadingZeros,
  type CountdownPart,
  type CountdownTarget,
  type CountdownUnit,
} from "@/lib/okui/countdown";
import { toNumerals, type Numerals } from "@/lib/okui/digits";
import { useFeedback } from "@/lib/okui/feedback";
import type { Messages } from "@/lib/okui/messages";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// Motion is not imported here. The turning of the digits is a second file that loads once a
// countdown is running in the browser, so a page that sets `animation={false}` carries none of it.
const CountdownDigits = React.lazy(() => import("./countdown-animated"));

type CountdownFormat = "digits" | "clock" | "text";
type CountdownSize = "sm" | "default" | "lg" | "xl";
type CountdownAnimation = "slide" | "flip";
type CountdownVariant =
  | "default"
  | "secondary"
  | "outline"
  | "ghost"
  | "success"
  | "warning"
  | "destructive"
  | "info";

// The colors of a box or a pill are the pairs a Badge uses, so a countdown sits among them. Every
// look has a border (clear when it is not an outline) so the looks are the same size.
const LOOK: Record<CountdownVariant, string> = {
  default: "border-transparent bg-primary text-primary-foreground",
  secondary: "border-transparent bg-secondary text-secondary-foreground",
  outline: "border-(--ok-edge) [--ok-edge:var(--border-strong,var(--border))] text-foreground",
  ghost: "border-transparent text-foreground",
  success: "border-transparent bg-success text-success-foreground",
  warning: "border-transparent bg-warning text-warning-foreground",
  destructive: "border-transparent bg-danger text-danger-foreground",
  info: "border-transparent bg-info text-info-foreground",
};

// Component tokens (rule 13). `--ok-countdown-font` is the size of the digits, set on the root by the
// size; everything that scales with the digits (the width of a digit, the padding of a box, the gap
// between boxes, the unit label) is a share of it, so a countdown keeps its proportions at any size.
// The two large sizes follow the width of their container, so four units fit a phone; they measure
// the root itself, so the root takes the width of its parent. Classes are written out in full, since
// Tailwind reads the source.
const DIGITS_SIZE: Record<CountdownSize, string> = {
  sm: "w-fit max-w-full [--ok-countdown-font:var(--ok-text-lg)]",
  default: "w-fit max-w-full [--ok-countdown-font:var(--ok-text-2xl)]",
  lg: "@container w-full [--ok-countdown-font:min(calc(var(--ok-text-3xl)*4/3),8.5cqi)]",
  xl: "@container w-full [--ok-countdown-font:min(calc(var(--ok-text-3xl)*32/15),9cqi)]",
};

// A pill is as high as a step of the control ladder (24, 28, 36 and 48 px) and sets the digits at its
// own text size.
const PILL_SIZE: Record<CountdownSize, string> = {
  sm: "h-(--ok-control-xs) px-2.5 text-xs [--ok-countdown-font:var(--ok-text-xs)]",
  default: "h-(--ok-control-sm) px-3 text-sm [--ok-countdown-font:var(--ok-text-sm)]",
  lg: "h-(--ok-control-lg) px-4 text-base [--ok-countdown-font:var(--ok-text-base)]",
  xl: "h-(--ok-control-2xl) px-5 text-xl [--ok-countdown-font:var(--ok-text-xl)]",
};

const TEXT_SIZE: Record<CountdownSize, string> = {
  sm: "text-sm",
  default: "text-base",
  lg: "text-xl",
  xl: "text-3xl",
};

const ROOT =
  "group/countdown relative max-w-full tabular-nums [--ok-countdown-unit:calc(var(--ok-countdown-font)*0.75)]";

const BOX = [
  "inline-flex items-center justify-center rounded-(--ok-radius-control) border",
  "px-[calc(var(--ok-countdown-font)*0.4)] py-[calc(var(--ok-countdown-font)*0.15)] text-(length:--ok-countdown-font) font-semibold leading-tight",
].join(" ");

const PILL =
  "inline-flex items-center gap-1 whitespace-nowrap rounded-(--ok-radius-badge) border font-medium";

// One digit's cell, drawn by the static digits and handed to the animated ones, so a countdown that
// has loaded its motion looks the same as it did a moment before. The width of a digit is a share
// of `--ok-countdown-font`, which the size sets, and the depth of a flip is a multiple of it.
const DIGIT_CELL =
  "relative inline-grid min-w-[calc(var(--ok-countdown-font)*0.6)] overflow-hidden text-center [--ok-countdown-depth:calc(var(--ok-countdown-font)*12)] perspective-(--ok-countdown-depth)";

function StaticDigits({ text }: { text: string }) {
  const chars = [...text];
  return (
    <span dir="ltr" className="inline-flex">
      {chars.map((char, index) => (
        <span key={chars.length - index} data-slot="countdown-digit" className={DIGIT_CELL}>
          {char}
        </span>
      ))}
    </span>
  );
}

function Digits({
  text,
  animation,
  ready,
}: {
  text: string;
  animation: CountdownAnimation | false;
  ready: boolean;
}) {
  if (!animation || !ready) return <StaticDigits text={text} />;
  return (
    <React.Suspense fallback={<StaticDigits text={text} />}>
      <CountdownDigits text={text} animation={animation} cell={DIGIT_CELL} />
    </React.Suspense>
  );
}

// The words that are read for a time: "3 hours and 4 minutes". While a minute or more is left the
// seconds are dropped, so the words change once a minute instead of every second. Units that are
// zero are left out, unless all of them are.
function words(
  seconds: number,
  units: readonly CountdownUnit[],
  messages: Messages,
  numerals: Numerals,
  dropSeconds: boolean,
): string {
  const shown = normalizeUnits(units);
  const coarse =
    dropSeconds && seconds >= 60 && shown.length > 1 ? shown.filter((u) => u !== "seconds") : shown;
  const parts = splitSeconds(seconds, coarse).filter((part) => part.value > 0);
  const list = parts.length > 0 ? parts : [{ unit: coarse[coarse.length - 1]!, value: 0 }];
  const text = messages.countdownJoin(
    list.map((part) => messages.countdownCount(part.unit, part.value)),
  );
  return toNumerals(text, numerals);
}

type CountdownProps = Omit<React.ComponentProps<"div">, "className" | "children"> & {
  className?: string;
  /**
   * The clock to draw, from `useCountdown`. Use it to start, pause, resume or reset the countdown
   * from your own buttons, or to share one clock between several displays. Without it the
   * countdown runs its own, from `to` or `duration` and the options below.
   */
  controller?: CountdownController;
  /** The moment to count to: a `Date`, epoch milliseconds, or text such as an ISO date. */
  to?: CountdownTarget;
  /** The zone (an IANA name) that `to` text with no offset is written in. Default: the device's. */
  timeZone?: string;
  /** Seconds to count, from the moment it starts, when there is no `to`. */
  duration?: number;
  /** Starts when it mounts. Default true. With false it waits for the controller's `start()`. */
  autoStart?: boolean;
  /** At zero, counts the time since instead of stopping, and says it is overdue. */
  overtime?: boolean;
  /** The clock, in epoch milliseconds. Default `Date.now`. See `serverClock` for a server's. */
  now?: () => number;
  /** Called with the value each time it changes, in whole seconds of the smallest unit. */
  onTick?: (seconds: number) => void;
  /** Called once when it reaches zero while it is running. Not called for a time already past. */
  onComplete?: () => void;
  /** The units to show, such as `["hours", "minutes"]`. The largest takes the time above it. */
  units?: CountdownUnit[];
  /** Hides the leading units that are zero, such as days when less than a day is left. */
  hideLeadingZeros?: boolean;
  /**
   * `digits` boxes each unit, with a name under it. `clock` is one line such as `02:03:04`.
   * `text` is words, such as "3 hours and 4 minutes". Default `digits`.
   */
  format?: CountdownFormat;
  /** The color of the boxes or the pill, the same names as a Badge. Default `secondary`. */
  variant?: CountdownVariant;
  /** `sm`, `default`, `lg` or `xl`. Default `default`. */
  size?: CountdownSize;
  /** What goes between the units, or `false` for nothing. Default a colon. */
  separator?: React.ReactNode;
  /** The name of each unit: `long`, `short`, or `false`. Default `long` for digits, none for clock. */
  labels?: "long" | "short" | false;
  /** The least digits of a unit, so 4 is `04`. Default 2. */
  minDigits?: number;
  /** The digits to write in. Default `latin`, the Western 0-9, in both languages. */
  numerals?: Numerals;
  /** How a digit changes: `slide`, `flip`, or `false` for no motion. Default `slide`. */
  animation?: CountdownAnimation | false;
  /**
   * The accessible name of the timer, such as "Sale ends in". Default is the text for "Time
   * remaining" in the page's language.
   */
  label?: string;
  /**
   * What the countdown does at zero. `message` shows `completeLabel` in place of the digits, `zero`
   * keeps them at zero, `hide` removes it from the page. Default `message`. Ignored with `overtime`.
   */
  completed?: "message" | "zero" | "hide";
  /** What `message` shows at zero. Default is the text for "Time's up". */
  completeLabel?: React.ReactNode;
  /** Switches to `urgentVariant` when this many seconds or fewer are left. */
  urgentBelow?: number;
  /** The look under `urgentBelow`, and while overdue. Default `destructive`. */
  urgentVariant?: CountdownVariant;
  /**
   * The seconds left at which a screen reader is told how long is left, politely, once. The end is
   * always said. Default is one hour, ten minutes, a minute, 30 seconds and 10 seconds. `false` says
   * only the end.
   */
  announceAt?: number[] | false;
};

const ANNOUNCE_AT = [3600, 600, 60, 30, 10];
// How long an announcement stays in its region before it is cleared.
const ANNOUNCEMENT_MS = 5000;

/**
 * Counts down to a moment or for a length of time, and shows it as boxed digits, a clock line or
 * words, in the page's language and in either numerals. It reads the clock each time it updates
 * instead of subtracting, so it stays right in a sleeping tab, and it is the same on the server
 * and in the first client render, then starts once it has mounted. A screen reader is told how
 * long is left only at a few moments, never every second.
 */
function Countdown({
  controller,
  to,
  timeZone,
  duration,
  autoStart,
  overtime,
  now,
  onTick,
  onComplete,
  ...props
}: CountdownProps) {
  // A countdown with a controller draws the clock it was given. Without one it makes its own;
  // `Own` exists so the hook is not called conditionally.
  return controller ? (
    <View controller={controller} moment={to} timeZone={timeZone} {...props} />
  ) : (
    <Own
      to={to}
      timeZone={timeZone}
      duration={duration}
      autoStart={autoStart}
      overtime={overtime}
      now={now}
      onTick={onTick}
      onComplete={onComplete}
      {...props}
    />
  );
}

type OwnProps = Omit<ViewProps, "controller" | "moment"> &
  Pick<
    CountdownProps,
    "to" | "duration" | "autoStart" | "overtime" | "now" | "onTick" | "onComplete"
  >;

function Own({
  to,
  duration,
  autoStart,
  overtime,
  now,
  onTick,
  onComplete,
  units,
  timeZone,
  ...props
}: OwnProps) {
  const granularity = normalizeUnits(units).at(-1);
  // The end of the count is the page's, not a person's: it is reported as `notify` from the `system`.
  const emit = useFeedback();
  const complete = React.useCallback(() => {
    onComplete?.();
    emit("notify", { source: "system" });
  }, [onComplete, emit]);
  const controller = useCountdown({
    to,
    timeZone,
    duration,
    autoStart,
    overtime,
    granularity,
    now,
    onTick,
    onComplete: complete,
  });
  const missing = to === undefined && duration === undefined;
  React.useEffect(() => {
    if (missing) warnOnce("countdownNeedsTarget");
  }, [missing]);
  return <View controller={controller} moment={to} timeZone={timeZone} units={units} {...props} />;
}

type ViewProps = Omit<
  CountdownProps,
  "to" | "duration" | "autoStart" | "overtime" | "now" | "onTick" | "onComplete" | "controller"
> & { controller: CountdownController; moment?: CountdownTarget };

function View({
  controller,
  moment,
  timeZone,
  units: unitsProp,
  hideLeadingZeros = false,
  format = "digits",
  variant = "secondary",
  size = "default",
  separator = ":",
  labels,
  minDigits = 2,
  numerals = "latin",
  animation = "slide",
  label,
  completed = "message",
  completeLabel,
  urgentBelow,
  urgentVariant = "destructive",
  announceAt = ANNOUNCE_AT,
  className,
  ref,
  ...props
}: ViewProps) {
  const messages = useMessages();
  const units = React.useMemo(() => normalizeUnits(unitsProp), [unitsProp]);
  const { seconds, ready, complete, late, status } = controller;
  const pending = seconds === undefined;
  const abs = pending ? 0 : Math.abs(seconds);
  const unitLabels = labels ?? (format === "digits" ? "long" : false);

  // What the page says now, and what is said aloud at a few moments.
  const spokenNow = pending
    ? ""
    : late && abs > 0
      ? messages.countdownOverdue(words(abs, units, messages, numerals, true))
      : complete
        ? messages.countdownComplete
        : messages.countdownRemaining(words(abs, units, messages, numerals, true));

  const [announcement, setAnnouncement] = React.useState("");
  const previous = React.useRef<number | undefined>(undefined);
  const wasComplete = React.useRef(false);
  const clearing = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => {
    if (!ready || seconds === undefined) return;
    const before = previous.current;
    previous.current = seconds;
    const ended = complete && !wasComplete.current;
    wasComplete.current = complete;
    let said: string | undefined;
    if (ended && before !== undefined) said = messages.countdownComplete;
    else if (status === "running" && !complete && before !== undefined) {
      const crossed = (announceAt || []).some((at) => before > at && seconds <= at);
      if (crossed) {
        said = messages.countdownRemaining(words(seconds, units, messages, numerals, true));
      }
    }
    if (said === undefined) return;
    setAnnouncement(said);
    clearTimeout(clearing.current);
    clearing.current = setTimeout(() => setAnnouncement(""), ANNOUNCEMENT_MS);
  }, [seconds, complete, status, ready, announceAt, messages, units, numerals]);
  React.useEffect(() => () => clearTimeout(clearing.current), []);

  const urgent =
    late ||
    (urgentBelow !== undefined && !pending && !complete && status !== "idle" && abs <= urgentBelow);
  const look: CountdownVariant = urgent ? urgentVariant : variant;

  // The datetime of the element read aloud: the moment counted to when there is one, else how long.
  const epoch = moment === undefined ? Number.NaN : toEpoch(moment, timeZone);
  const datetime = !ready
    ? undefined
    : Number.isFinite(epoch)
      ? new Date(epoch).toISOString()
      : toDuration(abs);

  const showMessage = complete && !late && completed === "message";
  const hidden = complete && !late && completed === "hide";

  const parts: CountdownPart[] = pending
    ? units.map((unit) => ({ unit, value: Number.NaN }))
    : splitSeconds(abs, units);
  const shown = hideLeadingZeros && !pending ? trimLeadingZeros(parts) : parts;
  const write = (part: CountdownPart) =>
    toNumerals(
      Number.isNaN(part.value) ? "-".repeat(minDigits) : pad(part.value, minDigits),
      numerals,
    );
  const unitName = (unit: CountdownUnit) =>
    unitLabels ? messages.countdownUnit(unit, unitLabels) : undefined;

  const overdue = late ? (
    <span data-slot="countdown-overdue" className="font-medium">
      {messages.countdownOvertime}
    </span>
  ) : null;

  const between = (index: number) =>
    index > 0 && separator !== false && separator !== null && separator !== undefined;

  let visual: React.ReactNode;
  if (showMessage) {
    visual = (
      <span data-slot="countdown-complete" className={cn(PILL, PILL_SIZE[size], LOOK[look])}>
        {completeLabel ?? messages.countdownComplete}
      </span>
    );
  } else if (format === "text") {
    visual = (
      <span data-slot="countdown-text" className="font-medium text-foreground">
        {pending
          ? "-"
          : late
            ? messages.countdownOverdue(words(abs, units, messages, numerals, false))
            : words(abs, units, messages, numerals, false)}
      </span>
    );
  } else if (format === "clock") {
    visual = (
      <span data-slot="countdown-clock" className={cn(PILL, PILL_SIZE[size], LOOK[look])}>
        {overdue}
        <span className="inline-flex items-baseline">
          {shown.map((part, index) => (
            <React.Fragment key={part.unit}>
              {between(index) ? (
                <span
                  data-slot="countdown-separator"
                  className="px-[calc(var(--ok-countdown-font)*0.2)]"
                >
                  {separator}
                </span>
              ) : null}
              <span data-slot="countdown-unit" data-unit={part.unit} className="inline-flex">
                <Digits text={write(part)} animation={animation} ready={ready} />
                {unitName(part.unit) ? (
                  <span className="ms-0.5 text-(length:--ok-countdown-unit) font-normal">
                    {unitName(part.unit)}
                  </span>
                ) : null}
              </span>
            </React.Fragment>
          ))}
        </span>
      </span>
    );
  } else {
    visual = (
      <span className="flex flex-col gap-1.5">
        {overdue ? <span className="text-xs text-muted-foreground">{overdue}</span> : null}
        <span className="flex items-start gap-x-[calc(var(--ok-countdown-font)*0.25)] text-(length:--ok-countdown-font)">
          {shown.map((part, index) => (
            <React.Fragment key={part.unit}>
              {between(index) ? (
                <span
                  data-slot="countdown-separator"
                  className="select-none border border-transparent py-[calc(var(--ok-countdown-font)*0.15)] font-semibold leading-tight text-muted-foreground"
                >
                  {separator}
                </span>
              ) : null}
              <span
                data-slot="countdown-unit"
                data-unit={part.unit}
                className="flex min-w-0 flex-col items-center"
              >
                <span className={cn(BOX, LOOK[look])}>
                  <Digits text={write(part)} animation={animation} ready={ready} />
                </span>
                {unitName(part.unit) ? (
                  <span
                    data-slot="countdown-label"
                    className="mt-1.5 text-xs font-medium text-muted-foreground group-data-[size=xl]/countdown:text-sm"
                  >
                    {unitName(part.unit)}
                  </span>
                ) : null}
              </span>
            </React.Fragment>
          ))}
        </span>
      </span>
    );
  }

  return (
    <div
      ref={ref}
      role="timer"
      aria-live="off"
      aria-label={label ?? messages.countdownLabel}
      data-slot="countdown"
      data-format={format}
      data-size={size}
      data-variant={look}
      data-status={showMessage ? "complete" : status}
      data-urgent={urgent ? "" : undefined}
      data-pending={pending || !ready ? "" : undefined}
      className={cn(
        ROOT,
        format === "digits" && !showMessage ? DIGITS_SIZE[size] : "inline-flex",
        format === "text" && TEXT_SIZE[size],
        hidden && "hidden",
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="contents">
        {visual}
      </span>
      <time dateTime={datetime} className="sr-only">
        {spokenNow}
      </time>
      <span
        data-slot="countdown-announcement"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </span>
    </div>
  );
}

export { Countdown };
export type { CountdownFormat, CountdownProps, CountdownSize, CountdownVariant };
