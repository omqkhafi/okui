// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/okui/avatar";
import { Button, type ButtonProps } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { Toggle } from "@/components/okui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { useMessages } from "@/hooks/okui/use-messages";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { ThumbsDownIcon } from "@/lib/okui/icons/thumbs-down";
import { ThumbsUpIcon } from "@/lib/okui/icons/thumbs-up";
import { TONE } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

// One turn of a conversation. A person's turn is one fill step (`--ok-fill-2`) that sits at the end of
// the line; the reply of a model has no box at all and takes the whole width, because it is long and
// holds blocks. Each takes the direction of its own text (`dir="auto"`), so an Arabic question and an
// English answer each sit on their own side of the same page.
//
// Flat: no turn, part or action draws a shadow, and nothing is set off by an edge. The bubble sets the
// two numbers of the nested radius on itself (its corner and its padding), so a block put inside it
// (a quote, a code block, a file chip) rounds with `rounded-inner` by what is left of the corner.

type MessageFrom = "user" | "assistant";

/**
 * Where a turn stands. `pending`: asked, nothing back yet. `streaming`: arriving. `done`:
 * finished. `error`: it failed. `stopped`: the person stopped it.
 */
type MessageStatus = "pending" | "streaming" | "done" | "error" | "stopped";

type MessageContextValue = { from: MessageFrom; status: MessageStatus };

const MessageContext = React.createContext<MessageContextValue>({
  from: "assistant",
  status: "done",
});

type MessageProps = Omit<React.ComponentProps<"article">, "aria-busy"> & {
  /** Who the turn belongs to. A person's turn is a fill at the end; a model's is flat and full. */
  from: MessageFrom;
  /** Where it stands. `pending` and `streaming` mark the turn busy for a screen reader. */
  status?: MessageStatus;
};

/**
 * One turn of a conversation. Put a `MessageContent` in it, and, when the turn needs them, a
 * `MessageHeader`, a `MessageFooter` and `MessageActions`. The turn is an `article` named for
 * who spoke, so a screen reader moving by article hears whose turn it is.
 */
function Message({
  from,
  status = "done",
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: MessageProps) {
  const messages = useMessages();
  const value = React.useMemo(() => ({ from, status }), [from, status]);
  return (
    <MessageContext.Provider value={value}>
      <article
        data-slot="message"
        data-from={from}
        data-status={status}
        aria-busy={status === "pending" || status === "streaming" ? true : undefined}
        aria-label={
          ariaLabel ?? (from === "user" ? messages.message.you : messages.message.assistant)
        }
        className={cn(
          "group/message flex min-w-0 flex-col gap-1.5",
          from === "user" ? "items-end" : "items-stretch",
          className,
        )}
        {...props}
      >
        {children}
      </article>
    </MessageContext.Provider>
  );
}

function MessageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-header"
      className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

type MessageAvatarProps = {
  /** The name of who spoke. It names the avatar and gives the fallback its initials. */
  name: string;
  /** The picture. Without one, or while it loads, the initials show. */
  src?: string;
  className?: string;
};

function MessageAvatar({ name, src, className }: MessageAvatarProps) {
  return (
    <Avatar name={name} size="sm" className={className}>
      {src ? <AvatarImage src={src} alt="" /> : null}
      <AvatarFallback />
    </Avatar>
  );
}

/**
 * The text of the turn. A person's is one fill step at most 80% wide and takes the direction of its
 * own letters; a model's has no box and is full. Put `Markdown`, text or any block in it.
 */
function MessageContent({ className, ...props }: React.ComponentProps<"div">) {
  const { from } = React.useContext(MessageContext);
  return (
    <div
      data-slot="message-content"
      dir={from === "user" ? "auto" : undefined}
      className={cn(
        "min-w-0 text-start",
        from === "user" &&
          "ok-text w-fit max-w-4/5 rounded-(--ok-radius-surface) bg-(--ok-fill-2) p-(--ok-space-inset-sm) text-foreground wrap-anywhere whitespace-pre-wrap [--ok-inset:var(--ok-space-inset-sm)] [--ok-radius-outer:var(--ok-radius-surface)]",
        from === "assistant" && "w-full text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function MessageFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-footer"
      className={cn("flex items-center gap-2 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

/** The turn, waiting for its first words: three dots, announced once as "Waiting for a reply". */
function MessagePending({
  className,
  label,
  ...props
}: Omit<React.ComponentProps<typeof Loader>, "variant">) {
  const messages = useMessages();
  return (
    <Loader
      variant="dots"
      size="sm"
      label={label ?? messages.message.pending}
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  );
}

/**
 * What happened to a turn that did not finish: a failure, said as an alert, or a stop the person
 * asked for. It reads `status` from its `Message` and draws nothing for any other. Pass children
 * to say it in your own words, and an action such as Retry beside it.
 */
function MessageNotice({ className, children, ...props }: React.ComponentProps<"div">) {
  const { status } = React.useContext(MessageContext);
  const messages = useMessages();
  if (status !== "error" && status !== "stopped") return null;
  const error = status === "error";
  return (
    <div
      data-slot="message-notice"
      role={error ? "alert" : "status"}
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 text-sm",
        error ? TONE.destructive.ink : "text-muted-foreground",
        className,
      )}
      {...props}
    >
      {error ? <Icon icon={AlertCircleIcon} aria-hidden /> : null}
      <span>{children ?? (error ? messages.message.error : messages.message.stopped)}</span>
    </div>
  );
}

type MessageActionsProps = React.ComponentProps<"div"> & {
  /**
   * When the actions show. `hover` shows them while the pointer is over the turn or focus is in
   * it; they are always shown on a touch screen. `always` keeps them in view, for the last turn.
   */
  reveal?: "hover" | "always";
  /** The name of the group. Defaults to "Message actions". */
  label?: string;
};

function MessageActions({ reveal = "hover", label, className, ...props }: MessageActionsProps) {
  const messages = useMessages();
  return (
    <div
      data-slot="message-actions"
      data-reveal={reveal}
      role="group"
      aria-label={label ?? messages.message.actions}
      className={cn(
        "flex items-center gap-0.5 text-muted-foreground",
        reveal === "hover" &&
          "opacity-0 transition-opacity duration-(--ok-dur-hover) ease-(--ok-ease-out) group-focus-within/message:opacity-100 group-hover/message:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

// An icon on its own is named by a tooltip, on hover and on keyboard focus: the tooltip is the
// control's name, so the control carries no `aria-label` of its own.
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

type MessageActionProps = Omit<ButtonProps, "children" | "aria-label"> & {
  /** What the action is called. Shown as a tooltip and read by a screen reader. */
  label: string;
  /** The icon, an OKUI `Icon`. */
  children: React.ReactNode;
};

/** One icon button of `MessageActions`, named by a tooltip. */
function MessageAction({ label, children, className, ...props }: MessageActionProps) {
  return (
    <Hint
      label={label}
      control={
        <Button
          variant="ghost"
          size="icon-sm"
          agentConfirm={false}
          className={className}
          {...props}
        />
      }
    >
      {children}
    </Hint>
  );
}

const COPIED_MS = 1500;

type MessageCopyProps = Omit<MessageActionProps, "label" | "children" | "onClick"> & {
  /** The text to copy: the plain text of the turn. */
  text: string;
  /** Called after the text was copied. */
  onCopy?: (text: string) => void;
  /** Replaces "Copy" and "Copied". */
  label?: string;
};

/** Copies `text`, and shows a check for a moment. The result is also said to a screen reader. */
function MessageCopy({ text, onCopy, label, ...props }: MessageCopyProps) {
  const messages = useMessages();
  const [state, setState] = React.useState<"idle" | "done">("idle");
  const hold = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(hold.current), []);

  async function copy() {
    clearTimeout(hold.current);
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
      onCopy?.(text);
    } catch {
      setState("idle");
    }
    hold.current = setTimeout(() => setState("idle"), COPIED_MS);
  }

  return (
    <>
      <MessageAction label={label ?? messages.message.copy} onClick={copy} {...props}>
        <Icon icon={state === "done" ? CheckIcon : CopyIcon} />
      </MessageAction>
      <span role="status" className="sr-only">
        {state === "done" ? messages.message.copied : ""}
      </span>
    </>
  );
}

type MessageFeedbackValue = "up" | "down" | null;

type MessageFeedbackProps = {
  /** The answer so far; `null` for none. Makes it controlled. */
  value?: MessageFeedbackValue;
  defaultValue?: MessageFeedbackValue;
  /** Called with `up`, `down`, or `null` when the person takes the answer back. */
  onValueChange?: (value: MessageFeedbackValue) => void;
  disabled?: boolean;
};

/**
 * "Good response" and "Bad response", two toggles of which at most one is on. Pressing the one
 * that is on takes the answer back. Each says whether it is on with `aria-pressed`.
 */
function MessageFeedback({
  value,
  defaultValue = null,
  onValueChange,
  disabled,
}: MessageFeedbackProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState<MessageFeedbackValue>(defaultValue);
  const current = value === undefined ? inner : value;
  function choose(next: MessageFeedbackValue) {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  }
  return (
    <>
      <Hint
        label={messages.message.goodResponse}
        control={
          <Toggle
            size="sm"
            pressed={current === "up"}
            disabled={disabled}
            onPressedChange={(pressed) => choose(pressed ? "up" : null)}
          />
        }
      >
        <Icon icon={ThumbsUpIcon} />
      </Hint>
      <Hint
        label={messages.message.badResponse}
        control={
          <Toggle
            size="sm"
            pressed={current === "down"}
            disabled={disabled}
            onPressedChange={(pressed) => choose(pressed ? "down" : null)}
          />
        }
      >
        <Icon icon={ThumbsDownIcon} />
      </Hint>
    </>
  );
}

type MessageBranchesProps = Omit<React.ComponentProps<"div">, "children" | "onChange"> & {
  /** How many versions there are (the answer regenerated, the question edited). */
  count: number;
  /** The version shown, from 0. Makes it controlled. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
};

/**
 * "‹ 2 / 3 ›": a turn that has more than one version (it was regenerated or edited) and a way to
 * move between them. The arrows face the direction of reading, and the position is said to a
 * screen reader as "2 of 3" when it changes. It shows nothing for a single version.
 */
function MessageBranches({
  count,
  index,
  defaultIndex = 0,
  onIndexChange,
  className,
  ...props
}: MessageBranchesProps) {
  const messages = useMessages();
  const [inner, setInner] = React.useState(defaultIndex);
  const raw = index === undefined ? inner : index;
  const current = Math.min(Math.max(raw, 0), Math.max(count - 1, 0));
  if (count < 2) return null;
  function go(next: number) {
    if (next < 0 || next > count - 1) return;
    if (index === undefined) setInner(next);
    onIndexChange?.(next);
  }
  return (
    <div
      data-slot="message-branches"
      role="group"
      aria-label={messages.message.versions}
      className={cn("flex items-center gap-0.5 text-muted-foreground", className)}
      {...props}
    >
      <MessageAction
        label={messages.message.previousVersion}
        disabled={current === 0}
        onClick={() => go(current - 1)}
      >
        <Icon icon={ChevronLeftIcon} className="rtl:rotate-180" />
      </MessageAction>
      <span
        aria-live="polite"
        aria-atomic="true"
        className="min-w-10 text-center text-xs tabular-nums"
      >
        <span aria-hidden>
          {current + 1} / {count}
        </span>
        <span className="sr-only">{messages.message.versionOf(current + 1, count)}</span>
      </span>
      <MessageAction
        label={messages.message.nextVersion}
        disabled={current === count - 1}
        onClick={() => go(current + 1)}
      >
        <Icon icon={ChevronRightIcon} className="rtl:rotate-180" />
      </MessageAction>
    </div>
  );
}

export {
  Message,
  MessageAction,
  MessageActions,
  MessageAvatar,
  MessageBranches,
  MessageContent,
  MessageCopy,
  MessageFeedback,
  MessageFooter,
  MessageHeader,
  MessageNotice,
  MessagePending,
};
export type {
  MessageActionProps,
  MessageActionsProps,
  MessageAvatarProps,
  MessageBranchesProps,
  MessageCopyProps,
  MessageFeedbackProps,
  MessageFeedbackValue,
  MessageFrom,
  MessageProps,
  MessageStatus,
};
