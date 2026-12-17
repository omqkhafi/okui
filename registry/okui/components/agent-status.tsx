// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { BUTTON_SIZE, controlBelow, controlSize, type ControlSize } from "@/lib/okui/control";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { CircleDashedIcon } from "@/lib/okui/icons/circle-dashed";
import { MessageDotsIcon } from "@/lib/okui/icons/message-dots";
import { PauseIcon } from "@/lib/okui/icons/pause";
import { PlayIcon } from "@/lib/okui/icons/play";
import { StopIcon } from "@/lib/okui/icons/stop";
import { TONE, type Tone } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

// One pill that says what an agent is doing and whose move it is: the phase, a line about the work,
// how long it has run, what it has cost, and the way to stop or resume it. It draws a status and
// nothing else. The agent, the clock of the run and the price are yours; it reads them.
//
// Flat, and a control of the ladder: the pill is as high as the rung `size` says and takes its side
// padding, gap, icon and text from it, with the control radius. What it says about the run is one
// recipe of `lib/tone.ts`: a soft fill (one step) with the ink of the tone of the phase, `neutral` while
// it works, `info` when it needs you, `success` when it is done and `destructive` on an error. The
// stop and resume buttons are ghost icon Buttons two rungs below the pill. No border, no shadow.
//
// Component tokens (rule 13):
//   --ok-agent-status-icon   the box of the phase icon, the icon size of the rung

type AgentPhase = "idle" | "thinking" | "working" | "waiting" | "paused" | "done" | "error";
type AgentTurn = "agent" | "you";

/** The phases in which time is running. */
const RUNNING: readonly AgentPhase[] = ["thinking", "working", "waiting"];

type AgentStatusProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What the agent is doing now. `waiting` means it needs you. */
  phase?: AgentPhase;
  /** A line about the work, such as "Editing src/app.ts". Shown after the phase. */
  label?: React.ReactNode;
  /** Whose move it is. By default it is yours while `waiting` or `paused`, and the agent's while it works. */
  turn?: AgentTurn;
  /** When the run began, as a date or milliseconds. The clock counts from it while the phase runs. */
  startedAt?: Date | number;
  /** When it ended. The clock stops there, and a `done` or `error` phase without it stops at the last tick. */
  endedAt?: Date | number;
  /** The time in seconds, when you keep the clock yourself. It wins over `startedAt`. */
  elapsed?: number;
  /** What the run has cost so far, in `currency`. */
  cost?: number;
  /** An ISO 4217 code for `cost`. */
  currency?: string;
  /** What you are willing to spend. Near it the cost turns to a warning, over it to an error. */
  budget?: number;
  /** Tokens used, shown with the cost in a compact form. */
  tokens?: number;
  /** Shows a stop button while the phase runs. */
  onStop?: () => void;
  /** Shows a resume button while it is `paused`. */
  onResume?: () => void;
  /** The rung of the control ladder the pill is drawn at, from `xs` to `2xl`. Default `md`. */
  size?: ControlSize;
};

// The tone of each phase. `idle` and `paused` are neutral with muted ink: nothing is happening.
const PHASE_TONE: Record<AgentPhase, Tone> = {
  idle: "neutral",
  thinking: "neutral",
  working: "neutral",
  waiting: "info",
  paused: "neutral",
  done: "success",
  error: "destructive",
};
const QUIET: readonly AgentPhase[] = ["idle", "paused"];

// The box of the phase icon at each rung, written in full so Tailwind finds each class.
const ICON: Record<ControlSize, string> = {
  xs: "[--ok-agent-status-icon:var(--ok-control-xs-icon)]",
  sm: "[--ok-agent-status-icon:var(--ok-control-sm-icon)]",
  md: "[--ok-agent-status-icon:var(--ok-control-md-icon)]",
  lg: "[--ok-agent-status-icon:var(--ok-control-lg-icon)]",
  xl: "[--ok-agent-status-icon:var(--ok-control-xl-icon)]",
  "2xl": "[--ok-agent-status-icon:var(--ok-control-2xl-icon)]",
};

const toMs = (value: Date | number | undefined) =>
  value === undefined ? undefined : value instanceof Date ? value.getTime() : value;

/** `m:ss`, or `h:mm:ss` past the hour, in Western digits. */
function formatClock(seconds: number): string {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = whole % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** A price in the page's language and the code you give, with Western digits. */
function formatCost(value: number, currency: string, locale: string): string {
  const options = {
    style: "currency",
    currency,
    maximumFractionDigits: value < 1 ? 3 : 2,
  } as const;
  try {
    return new Intl.NumberFormat(`${locale}-u-nu-latn`, options).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function PhaseIcon({ phase }: { phase: AgentPhase }) {
  if (phase === "thinking" || phase === "working") {
    return (
      <span
        aria-hidden
        className="flex size-(--ok-agent-status-icon) shrink-0 items-center justify-center"
      >
        <Loader aria-hidden size="sm" />
      </span>
    );
  }
  const icon = {
    idle: CircleDashedIcon,
    waiting: MessageDotsIcon,
    paused: PauseIcon,
    done: CheckCircleIcon,
    error: AlertCircleIcon,
  }[phase];
  return <Icon icon={icon} aria-hidden className="size-(--ok-agent-status-icon) shrink-0" />;
}

/**
 * The status of an agent: its phase, a line about the work, whose move it is, the time and the cost.
 * It is a status region: a screen reader hears the phase when it changes, and the ticking clock is
 * not read out, only the time a finished run took.
 */
function AgentStatus({
  phase = "idle",
  label,
  turn,
  startedAt,
  endedAt,
  elapsed,
  cost,
  currency = "USD",
  budget,
  tokens,
  onStop,
  onResume,
  size = "md",
  className,
  ...props
}: AgentStatusProps) {
  const messages = useMessages();
  const locale = useLocale();
  const copy = messages.agentStatus;
  const running = RUNNING.includes(phase);
  const start = toMs(startedAt);
  const end = toMs(endedAt);
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    if (!running || start === undefined || end !== undefined || elapsed !== undefined) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [running, start, end, elapsed]);
  const seconds =
    elapsed !== undefined
      ? elapsed
      : start === undefined
        ? undefined
        : Math.max(0, ((end ?? Math.max(now, start)) - start) / 1000);
  const move: AgentTurn = turn ?? (phase === "waiting" || phase === "paused" ? "you" : "agent");
  const showMove = phase !== "idle" && phase !== "done" && phase !== "error";
  const hasCost = cost !== undefined && Number.isFinite(cost);
  const ratio = hasCost && budget && budget > 0 ? (cost as number) / budget : 0;
  const budgetState = ratio >= 1 ? "over" : ratio >= 0.8 ? "near" : undefined;
  const compact = new Intl.NumberFormat(`${locale}-u-nu-latn`, {
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const spoken =
    (phase === "done" || phase === "error") && seconds !== undefined
      ? copy.tookSeconds(Math.round(seconds))
      : undefined;
  const bundle = controlSize(size);
  const part = BUTTON_SIZE[controlBelow(size)].icon;
  const action = running && onStop ? "stop" : phase === "paused" && onResume ? "resume" : undefined;
  return (
    <div
      data-slot="agent-status"
      data-phase={phase}
      data-turn={showMove ? move : undefined}
      data-budget={budgetState}
      data-action={action}
      role="status"
      className={cn(
        "ok-text inline-flex max-w-full min-w-0 items-center rounded-(--ok-radius-control) data-action:pe-(--ok-space-stack-xs)",
        bundle.height,
        bundle.px,
        bundle.gap,
        bundle.text,
        ICON[size],
        TONE[PHASE_TONE[phase]].soft,
        QUIET.includes(phase) && "text-muted-foreground",
        className,
      )}
      {...props}
    >
      <PhaseIcon phase={phase} />
      <span className="sr-only">
        {copy.phases[phase]}
        {showMove ? `. ${copy.turn[move]}` : ""}
        {spoken ? `. ${spoken}` : ""}
        {budgetState ? `. ${budgetState === "over" ? copy.overBudget : copy.nearBudget}` : ""}
      </span>
      <span aria-hidden className="shrink-0 font-medium">
        {copy.phases[phase]}
      </span>
      {label ? (
        <span dir="auto" className="min-w-0 truncate text-muted-foreground">
          {label}
        </span>
      ) : null}
      {showMove ? (
        <span aria-hidden className="shrink-0 text-muted-foreground">
          {copy.turn[move]}
        </span>
      ) : null}
      {seconds !== undefined ? (
        <bdi
          dir="ltr"
          aria-hidden
          suppressHydrationWarning
          className="shrink-0 tabular-nums text-muted-foreground"
        >
          {formatClock(seconds)}
        </bdi>
      ) : null}
      {hasCost || tokens !== undefined ? (
        <span
          aria-hidden
          className={cn(
            "shrink-0 tabular-nums text-muted-foreground",
            budgetState === "near" && TONE.warning.ink,
            budgetState === "over" && TONE.destructive.ink,
          )}
        >
          <bdi dir="ltr">
            {hasCost ? formatCost(cost as number, currency, locale) : null}
            {hasCost && tokens !== undefined ? " · " : null}
            {tokens !== undefined ? compact.format(tokens) : null}
          </bdi>
        </span>
      ) : null}
      {action === "stop" ? (
        <Button
          type="button"
          variant="ghost"
          size={part}
          agentConfirm={false}
          aria-label={copy.stop}
          onClick={onStop}
        >
          <Icon icon={StopIcon} aria-hidden />
        </Button>
      ) : null}
      {action === "resume" ? (
        <Button
          type="button"
          variant="ghost"
          size={part}
          agentConfirm={false}
          aria-label={copy.resume}
          onClick={onResume}
        >
          <Icon icon={PlayIcon} aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}

export { AgentStatus, formatClock, formatCost };
export type { AgentPhase, AgentStatusProps, AgentTurn };
