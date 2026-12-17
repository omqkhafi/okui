// SPDX-License-Identifier: Apache-2.0
"use client";

import { ariaKeyshortcuts, useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { Kbd } from "@/components/okui/kbd";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  useToaster,
  type ToastRegionProps,
} from "@/components/okui/toast";
import { useMessages } from "@/hooks/okui/use-messages";
import { useFeedback } from "@/lib/okui/feedback";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import {
  createUndoToast,
  progressRemaining,
  secondsRemaining,
  summarize,
  type UndoEntry,
  type UndoInput,
  type UndoKind,
  type UndoOptions,
  type UndoPhase,
  type UndoPolicy,
  type UndoState,
  type UndoToastController,
} from "@/lib/okui/undo-toast";
import { TONE } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

// The shared controller, for removals that are made away from a component: a store, a fetch helper.
// An `UndoToaster` without a `controller` shows it, as a `Toaster` shows the shared `toast`.
const undoToast: UndoToastController<any> = createUndoToast<any>();

/**
 * A controller of your own: made once and kept, and it commits what is waiting when the component
 * goes away, so a route change never loses a removal. It re-renders its component only when the set
 * of hidden rows changes (a removal, an undo, a commit), not on the countdown. The options are read
 * on every render, so the latest `onCommit` and `onUndo` always run.
 */
function useUndoToast<T = unknown>(options?: UndoOptions<T>): UndoToastController<T> {
  const [controller] = React.useState(() => createUndoToast<T>(options));
  controller.configure(options ?? {});
  React.useSyncExternalStore(controller.subscribe, controller.getRevision, controller.getRevision);
  React.useEffect(() => controller.attach(), [controller]);
  React.useEffect(
    () => () => {
      void controller.commit();
    },
    [controller],
  );
  return controller;
}

/** The state of a controller, for a custom view: it changes with the countdown's pauses and faces. */
function useUndoToastState<T = unknown>(controller: UndoToastController<T>): UndoState<T> {
  return React.useSyncExternalStore(controller.subscribe, controller.getState, controller.getState);
}

// Component tokens (rule 13), written once here, in full, so Tailwind finds each class. The countdown
// is drawn as a Meter is (a track of `--ok-fill-2` and the primary color as the fill), and its sizes
// are steps of the system's own scales.
//   --ok-undo-toast-face       the box of the countdown ring, and of the icon that replaces it
//                              (--ok-control-sm, the height of the buttons beside it).
//   --ok-undo-toast-bar        how thick the bar along the foot of the toast is (--ok-space-stack-xs,
//                              a Meter's thin track).
//   --ok-undo-toast-remaining  how much of the window is left, from 1 to 0. Written to the toast on every
//                              frame, so the ring and the bar follow it without a render.
const TOKENS =
  "[--ok-undo-toast-face:var(--ok-control-sm)] [--ok-undo-toast-bar:var(--ok-space-stack-xs)]";

type Indicator = "ring" | "bar" | "none";

type UndoToasterProps<T = unknown> = Omit<ToastRegionProps, "children" | "toaster"> & {
  /** The queue it shows. Without one, the shared `undoToast`. */
  controller?: UndoToastController<T>;
  /**
   * The countdown you can see: a `ring` with the seconds in it, a `bar` along the foot of the
   * toast, or `none`. The seconds and the sentence say it too, so the color is never alone.
   */
  indicator?: Indicator;
  /** The key that undoes while the toast is showing, and is drawn on the button. `false` turns it off. */
  undoShortcut?: string | false;
  /** A close button, which keeps the removal and closes the toast. Escape and a swipe do the same. */
  closeButton?: boolean;
  /** What the things are called, counted in your own words: `(n) => n === 1 ? "a file" : n + " files"`. */
  noun?: (n: number) => string;
  /** The whole sentence for a batch, in place of "3 items deleted". */
  message?: (entries: readonly UndoEntry<T>[]) => string;
};

const FACE_KEY = "mod+z";

// One face of the toast: its words, for the title the screen reader hears, and for the page.
function useWords<T>(
  state: UndoState<T>,
  {
    noun,
    message,
    shortcut,
  }: {
    noun?: UndoToasterProps<T>["noun"];
    message?: UndoToasterProps<T>["message"];
    shortcut: string | false;
  },
) {
  const messages = useMessages();
  const hint = useShortcutHint(shortcut || FACE_KEY);
  const summary = message ? message(state.entries) : summarize(state.entries, messages, noun);
  const items = noun ?? messages.undoToastItems;
  const seconds = secondsRemaining(state.duration);
  const within = Number.isFinite(seconds) ? messages.undoToastWithin(seconds) : "";
  const keys = shortcut ? messages.undoToastShortcut(hint.text) : "";
  switch (state.phase) {
    case "undone":
      return { title: messages.undoToastRestored(items(state.entries.length)), description: "" };
    case "failed":
      return { title: messages.undoToastCommitFailed, description: "" };
    case "undoing":
      return { title: summary, description: messages.undoToastUndoing };
    default:
      return {
        title: summary,
        description: [state.error === "undo" ? messages.undoToastUndoFailed : "", within, keys]
          .filter(Boolean)
          .join(" "),
      };
  }
}

// The countdown, written to the element as a custom property so a ring and a bar follow it without
// a render per frame, and the whole seconds handed back to render. A held countdown stops the loop,
// and the last frame stays where it was.
function useCountdown<T>(
  controller: UndoToastController<T>,
  state: UndoState<T>,
  target: React.RefObject<HTMLElement | null>,
) {
  const counting = state.phase === "counting";
  const [seconds, setSeconds] = React.useState(() => secondsRemaining(controller.remaining()));
  React.useEffect(() => {
    if (!counting) return;
    let frame = 0;
    const draw = () => {
      const rest = controller.remaining();
      target.current?.style.setProperty(
        "--ok-undo-toast-remaining",
        String(progressRemaining(rest, state.duration)),
      );
      setSeconds(secondsRemaining(rest));
      if (!state.paused) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [controller, counting, state.duration, state.generation, state.paused, target]);
  return seconds;
}

const RING = 11;
const CIRCUMFERENCE = 2 * Math.PI * RING;

// The face of the countdown: a ring with the seconds in it while counting, the spinner while the
// undo runs, a check once it is restored, an alert when something failed. All of them are decoration
// for the eye: the title says the same thing.
function Face({
  phase,
  seconds,
  nudged,
  finite,
}: {
  phase: UndoPhase;
  seconds: number;
  nudged: boolean;
  finite: boolean;
}) {
  if (phase === "undoing") {
    return <span className="ok-spinner [--ok-spinner-size:var(--ok-control-2xl-icon)]" />;
  }
  if (phase === "undone") {
    return (
      <Icon
        icon={CheckCircleIcon}
        className={cn("size-(--ok-control-2xl-icon)", TONE.success.ink)}
      />
    );
  }
  if (phase === "failed") {
    return (
      <Icon icon={AlertIcon} className={cn("size-(--ok-control-2xl-icon)", TONE.destructive.ink)} />
    );
  }
  return (
    <span
      data-slot="undo-toast-ring"
      className={cn(
        "relative flex size-(--ok-undo-toast-face) items-center justify-center text-foreground transition-transform duration-(--ok-dur-fast) ease-(--ok-ease-out) motion-reduce:transition-none",
        nudged && "scale-110 motion-reduce:scale-100",
      )}
    >
      <svg
        viewBox="0 0 28 28"
        className="absolute inset-0 size-full -rotate-90 rtl:-scale-x-100 rtl:rotate-90"
        fill="none"
        strokeWidth="2.5"
      >
        <circle cx="14" cy="14" r={RING} className="stroke-(--ok-fill-2)" />
        <circle
          cx="14"
          cy="14"
          r={RING}
          strokeLinecap="round"
          className="stroke-primary"
          strokeDasharray={CIRCUMFERENCE}
          style={{
            strokeDashoffset: `calc(${CIRCUMFERENCE} * (1 - var(--ok-undo-toast-remaining, 1)))`,
          }}
        />
      </svg>
      {finite ? (
        <span className="relative text-2xs leading-none font-medium tabular-nums">{seconds}</span>
      ) : null}
    </span>
  );
}

function UndoContent<T>({
  controller,
  indicator,
  shortcut,
  closeButton,
  noun,
  message,
}: {
  controller: UndoToastController<T>;
  indicator: Indicator;
  shortcut: string | false;
  closeButton: boolean;
  noun?: UndoToasterProps<T>["noun"];
  message?: UndoToasterProps<T>["message"];
}) {
  const messages = useMessages();
  const state = useUndoToastState(controller);
  const root = React.useRef<HTMLDivElement>(null);
  const seconds = useCountdown(controller, state, root);
  // The words are read from the controller, not from the toast's data: the data is what a screen
  // reader is told, and it follows one render behind, so showing it could flash the old sentence.
  const words = useWords(state, { noun, message, shortcut });

  // The page made this toast, not a person: it reports that a removal can be undone, that it was,
  // and that it failed, as the `system`, once per change of phase.
  const emit = useFeedback();
  const phase = React.useRef(state.phase);
  React.useEffect(() => {
    const before = phase.current;
    phase.current = state.phase;
    if (before === state.phase) return;
    if (state.phase === "counting" && before === "idle") emit("notify", { source: "system" });
    else if (state.phase === "undone") emit("success", { source: "system" });
    else if (state.phase === "failed") emit("error", { source: "system" });
  }, [state.phase, emit]);

  // A removal that joins the batch nudges the ring: the window has refilled.
  const [nudged, setNudged] = React.useState(false);
  const first = React.useRef(state.generation);
  React.useEffect(() => {
    if (state.generation === first.current) return;
    first.current = state.generation;
    setNudged(true);
    const id = setTimeout(() => setNudged(false), 160);
    return () => clearTimeout(id);
  }, [state.generation]);

  const finite = Number.isFinite(state.duration);
  const counting = state.phase === "counting" || state.phase === "undoing";
  const failed = state.phase === "failed";
  const note =
    state.phase === "undoing"
      ? messages.undoToastUndoing
      : state.error === "undo"
        ? messages.undoToastUndoFailed
        : "";

  return (
    <div
      ref={root}
      data-slot="undo-toast"
      data-phase={state.phase}
      data-paused={state.paused ? "" : undefined}
      className={cn("contents", TOKENS)}
    >
      {indicator === "ring" || !counting ? (
        <span
          data-slot="toast-icon"
          aria-hidden="true"
          className="flex size-(--ok-undo-toast-face) shrink-0 items-center justify-center"
        >
          <Face phase={state.phase} seconds={seconds} nudged={nudged} finite={finite} />
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-(--ok-space-stack-xs)">
        <ToastTitle>{words.title}</ToastTitle>
        {counting ? (
          <ToastDescription className="sr-only">{words.description}</ToastDescription>
        ) : null}
        {note ? (
          <p aria-hidden="true" className="m-0 text-pretty text-muted-foreground">
            {note}
          </p>
        ) : null}
      </div>
      {counting || failed || closeButton ? (
        <div className="flex shrink-0 items-center gap-(--ok-space-stack-sm)">
          {counting || failed ? (
            <ToastAction
              dismiss={false}
              onAction={() => (failed ? controller.retry() : controller.undo())}
              aria-keyshortcuts={!failed && shortcut ? ariaKeyshortcuts(shortcut) : undefined}
              variant={failed ? "secondary" : "default"}
            >
              {(button) =>
                button.pending || state.phase === "undoing" ? (
                  <>
                    <span className="ok-spinner" aria-hidden="true" />
                    {messages.undoToastUndo}
                  </>
                ) : (
                  <>
                    {failed ? messages.tryAgain : messages.undoToastUndo}
                    {!failed && shortcut ? (
                      <Kbd
                        keys={shortcut}
                        variant="inherit"
                        size="sm"
                        decorative
                        className="pointer-coarse:hidden"
                      />
                    ) : null}
                  </>
                )
              }
            </ToastAction>
          ) : null}
          {closeButton || failed ? <ToastClose /> : null}
        </div>
      ) : null}
      {indicator === "bar" && state.phase === "counting" && finite ? (
        <span
          aria-hidden="true"
          data-slot="undo-toast-bar"
          className="absolute inset-x-0 bottom-0 h-(--ok-undo-toast-bar) bg-(--ok-fill-2)"
        >
          <span
            className="absolute inset-y-0 end-0 bg-primary"
            style={{ width: "calc(var(--ok-undo-toast-remaining, 1) * 100%)" }}
          />
        </span>
      ) : null}
    </div>
  );
}

/**
 * The region that shows a controller's toast. Place it once; while removals wait it is a toast with
 * what was done, a countdown, and Undo with its shortcut. Hovering or focusing the toast holds the
 * countdown, and it goes on with what remains. Escape, a swipe or the close button keep the
 * removal now. It is a toast region of its own, so give it a place the app's `Toaster` does not use.
 */
function UndoToaster<T = unknown>({
  controller = undoToast as UndoToastController<T>,
  indicator = "ring",
  undoShortcut = FACE_KEY,
  closeButton = false,
  noun,
  message,
  position = "bottom-center",
  "aria-label": label,
  ...props
}: UndoToasterProps<T>) {
  const messages = useMessages();
  const toaster = useToaster({ duration: Infinity });
  const state = useUndoToastState(controller);
  const words = useWords(state, { noun, message, shortcut: undoShortcut });
  const shown = React.useRef<{ id: string; title: string; description: string } | null>(null);

  React.useEffect(() => controller.attach(), [controller]);

  // Undo works from anywhere on the page while the window is open, but not inside a text field,
  // which keeps its own undo.
  useShortcut(
    undoShortcut && state.phase === "counting" ? undoShortcut : null,
    () => {
      void controller.undo();
    },
    { allowInInput: false, description: messages.undoToastUndo },
  );

  // The controller is the truth, and the SDK toast is its seat: it makes the toast when removals
  // wait, says the new words when they change (which is what a screen reader hears), and closes it
  // when nothing remains. The countdown is drawn from the controller, so it never touches this.
  React.useEffect(() => {
    const current = shown.current;
    if (state.phase === "idle") {
      if (current) toaster.dismiss(current.id);
      shown.current = null;
      return;
    }
    const { title, description } = words;
    if (!current) {
      const id = toaster({
        title,
        description,
        duration: Infinity,
        priority: "polite",
        onDismiss: (details) => {
          if (details.reason === "imperative") return;
          if (controller.getState().phase === "undoing") details.cancel();
          else controller.dismiss();
        },
      });
      shown.current = { id, title, description };
    } else if (current.title !== title || current.description !== description) {
      toaster.update(current.id, { title, description });
      shown.current = { ...current, title, description };
    }
  }, [controller, state.phase, toaster, words]);

  return (
    <ToastRegion
      {...props}
      toaster={toaster}
      position={position}
      maxVisible={1}
      aria-label={label ?? messages.undoToastRegion}
    >
      {() => (
        <Toast
          onPointerEnter={() => controller.pause("pointer")}
          onPointerLeave={() => controller.resume("pointer")}
          onFocus={() => controller.pause("focus")}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              controller.resume("focus");
            }
          }}
        >
          <UndoContent
            controller={controller}
            indicator={indicator}
            shortcut={undoShortcut}
            closeButton={closeButton}
            noun={noun}
            message={message}
          />
        </Toast>
      )}
    </ToastRegion>
  );
}

export { createUndoToast, undoToast, UndoToaster, useUndoToast, useUndoToastState };
export type {
  Indicator as UndoToastIndicator,
  UndoEntry,
  UndoInput,
  UndoKind,
  UndoOptions,
  UndoPhase,
  UndoPolicy,
  UndoState,
  UndoToasterProps,
  UndoToastController,
};
