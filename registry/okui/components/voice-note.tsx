// SPDX-License-Identifier: Apache-2.0
"use client";

import { isMotionValue, useAnimationFrame, useReducedMotion, type MotionValue } from "motion/react";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { useMessages } from "@/hooks/okui/use-messages";
import { toNumerals, type Numerals } from "@/lib/okui/digits";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { MicIcon } from "@/lib/okui/icons/mic";
import { TrashIcon } from "@/lib/okui/icons/trash";
import { clamp01, rmsLevel } from "@/lib/okui/voice";
import { cn } from "@/lib/utils";

// The bar of a voice message: a microphone button that turns into a recording bar with the waveform of
// the last moments, a timer, and the two ways out, send or throw away. It never opens a microphone and
// never keeps audio: you start the recording when `onRecordingChange(true)` fires, give it the level
// of the voice (a number, a motion value or an analyser) and take the result in `onSend`.

type VoiceNoteSend = {
  /** How long it recorded, in seconds. */
  duration: number;
  /** `send` when the person pressed send, `limit` when `maxDuration` ended it. */
  reason: "send" | "limit";
};

type VoiceNoteProps = Omit<React.ComponentProps<"div">, "children" | "onError"> & {
  /** Whether it is recording. Controlled. Without it, the component holds the state itself. */
  recording?: boolean;
  /** Whether it starts recording, when it holds the state itself. */
  defaultRecording?: boolean;
  /** Called when a person starts, sends or discards, or `maxDuration` is reached. Start your recorder on `true`, stop it on `false`. */
  onRecordingChange?: (recording: boolean) => void;
  /** How loud the voice is now, 0 to 1. A `MotionValue` follows without rendering the page again. */
  level?: number | MotionValue<number>;
  /** An analyser of yours, read every frame. It wins over `level`. The component never opens a microphone. */
  analyser?: AnalyserNode | null;
  /** Ends and sends the recording after this many seconds. Without it, there is no limit. */
  maxDuration?: number;
  /** Called with how long it recorded when the person presses send, or when `maxDuration` ends it. */
  onSend?: (details: VoiceNoteSend) => void;
  /** Called with how long it recorded when the person discards it, with the button or the Escape key. */
  onDiscard?: (details: { duration: number }) => void;
  /** Stops a new recording from starting. One already going is not stopped. */
  disabled?: boolean;
  /** The digits of the timer: `latin` (default), `arabic`, `persian`, `devanagari` or `bengali`. */
  numerals?: Numerals;
  /** Your own words, in place of the built-in ones. */
  labels?: Partial<Record<"record" | "recording" | "discard" | "send", string>>;
};

// How many bars the waveform shows, and how often it takes a new one, in milliseconds.
const BARS = 32;
const EVERY = 70;
const EVERY_REDUCED = 280;
// The shortest a bar gets, so a quiet voice still leaves a line.
const FLOOR = 0.14;

function clock(seconds: number, numerals: Numerals) {
  const whole = Math.max(0, Math.floor(seconds));
  return toNumerals(`${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`, numerals);
}

/** Seconds since a `performance.now()` mark, or 0 when there is none. */
function secondsSince(mark: number) {
  return mark ? (performance.now() - mark) / 1000 : 0;
}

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

/** The bars: each frame of a clock moves the history along and writes the heights straight to the page. */
function Waveform({
  level,
  analyser,
}: {
  level: number | MotionValue<number>;
  analyser: AnalyserNode | null;
}) {
  const reduced = useReducedMotion() ?? false;
  const bars = React.useRef<(HTMLSpanElement | null)[]>([]);
  const history = React.useRef(new Array<number>(BARS).fill(0));
  const last = React.useRef(0);
  const sample = React.useRef<Uint8Array<ArrayBuffer> | null>(null);

  useAnimationFrame((time) => {
    if (time - last.current < (reduced ? EVERY_REDUCED : EVERY)) return;
    last.current = time;
    let value: number;
    if (analyser) {
      if (sample.current?.length !== analyser.fftSize) {
        sample.current = new Uint8Array(new ArrayBuffer(analyser.fftSize));
      }
      analyser.getByteTimeDomainData(sample.current);
      value = rmsLevel(sample.current);
    } else {
      value = clamp01(isMotionValue(level) ? level.get() : level);
    }
    const heights = history.current;
    heights.shift();
    heights.push(value);
    heights.forEach((height, index) => {
      const bar = bars.current[index];
      if (bar) bar.style.transform = `scaleY(${Math.max(FLOOR, Math.min(1, height * 1.4))})`;
    });
  });

  return (
    <span aria-hidden className="flex h-6 min-w-0 flex-1 items-center justify-between gap-0.5">
      {Array.from({ length: BARS }, (_, index) => (
        <span
          key={index}
          ref={(node) => {
            bars.current[index] = node;
          }}
          className="h-full w-0.5 origin-center rounded-full bg-current opacity-70 transition-transform duration-100 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleY(${FLOOR})` }}
        />
      ))}
    </span>
  );
}

/**
 * The voice message bar. Idle, it is a microphone button; recording, it is a bar with a discard
 * button, a pulsing dot with the timer, the waveform and a send button. Escape discards. Start your
 * recorder when `onRecordingChange` says `true`, feed it a `level` or an `analyser`, and take the
 * length in `onSend`.
 */
function VoiceNote({
  recording,
  defaultRecording = false,
  onRecordingChange,
  level = 0,
  analyser = null,
  maxDuration,
  onSend,
  onDiscard,
  disabled = false,
  numerals = "latin",
  labels,
  className,
  ...props
}: VoiceNoteProps) {
  const messages = useMessages();
  const words = { ...messages.voiceNote, ...labels };
  const [own, setOwn] = React.useState(defaultRecording);
  const controlled = recording !== undefined;
  const on = controlled ? recording : own;
  const set = (next: boolean) => {
    if (!controlled) setOwn(next);
    onRecordingChange?.(next);
  };

  const started = React.useRef(0);
  const [seconds, setSeconds] = React.useState(0);
  const focusTo = React.useRef<"send" | "record" | null>(null);
  const record = React.useRef<HTMLButtonElement>(null);
  const send = React.useRef<HTMLButtonElement>(null);
  const latest = React.useRef({ onSend, onDiscard, onRecordingChange, maxDuration, controlled });
  React.useLayoutEffect(() => {
    latest.current = { onSend, onDiscard, onRecordingChange, maxDuration, controlled };
  });

  const finish = React.useCallback((kind: "send" | "limit" | "discard") => {
    const now = latest.current;
    const duration = Math.round(secondsSince(started.current) * 10) / 10;
    started.current = 0;
    setSeconds(0);
    focusTo.current = "record";
    if (!now.controlled) setOwn(false);
    now.onRecordingChange?.(false);
    if (kind === "discard") now.onDiscard?.({ duration });
    else now.onSend?.({ duration, reason: kind });
  }, []);

  // The clock runs while it records: it starts at zero each time, and ends the recording at the limit.
  React.useEffect(() => {
    if (!on) return;
    started.current = performance.now();
    const timer = window.setInterval(() => {
      const now = secondsSince(started.current);
      setSeconds(Math.floor(now));
      const limit = latest.current.maxDuration;
      if (limit !== undefined && Number.isFinite(limit) && now >= limit) finish("limit");
    }, 200);
    return () => {
      window.clearInterval(timer);
      setSeconds(0);
    };
  }, [on, finish]);

  // After a press changes what is on the page, the focus goes where the button it pressed went.
  React.useEffect(() => {
    if (focusTo.current === "send") send.current?.focus();
    if (focusTo.current === "record") record.current?.focus();
    focusTo.current = null;
  }, [on]);

  return (
    <div
      data-slot="voice-note"
      data-state={on ? "recording" : "idle"}
      className={cn("inline-flex", on && "w-full", className)}
      {...props}
    >
      {on ? (
        <div
          data-slot="voice-note-bar"
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            finish("discard");
          }}
          className="flex w-full min-w-0 items-center gap-2 rounded-full bg-muted p-1 ps-1.5 pe-1 text-foreground"
        >
          <Hint
            label={words.discard}
            control={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="rounded-full text-destructive"
                data-agent-confirm={messages.confirmByPerson}
                onClick={() => finish("discard")}
              />
            }
          >
            <Icon icon={TrashIcon} />
          </Hint>
          <span role="status" className="sr-only">
            {words.recording}
          </span>
          <span
            aria-hidden
            className="size-2 shrink-0 animate-pulse rounded-full bg-destructive motion-reduce:animate-none"
          />
          <bdi dir="ltr" role="timer" aria-live="off" className="shrink-0 text-sm tabular-nums">
            {clock(seconds, numerals)}
          </bdi>
          <Waveform level={level} analyser={analyser} />
          <Hint
            label={words.send}
            control={
              <Button
                ref={send}
                type="button"
                size="icon-sm"
                agentConfirm={false}
                className="rounded-full"
                onClick={() => finish("send")}
              />
            }
          >
            <Icon icon={ArrowUpIcon} />
          </Hint>
        </div>
      ) : (
        <Hint
          label={words.record}
          control={
            <Button
              ref={record}
              type="button"
              variant="ghost"
              size="icon-sm"
              agentConfirm={false}
              className="rounded-full"
              disabled={disabled}
              onClick={() => {
                focusTo.current = "send";
                set(true);
              }}
            />
          }
        >
          <Icon icon={MicIcon} />
        </Hint>
      )}
    </div>
  );
}

export { VoiceNote };
export type { VoiceNoteProps, VoiceNoteSend };
