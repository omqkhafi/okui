// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource } from "@/lib/okui/feedback";
import { EyeIcon } from "@/lib/okui/icons/eye";
import { EyeOffIcon } from "@/lib/okui/icons/eye-off";
import { cn } from "@/lib/utils";

const MASK = "•••• ••••";

type RevealButtonProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What the value is, such as "API key". It names the field and the button. */
  label: string;
  /** The hidden value. It is in the page only while it shows. */
  secret: string;
  /** What stands in for the value while it is hidden. */
  masked?: string;
  /** `hold` shows the value only while pressed; `toggle` shows it until the next press. */
  mode?: "hold" | "toggle";
  /** Controls whether the value shows. */
  revealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  disabled?: boolean;
  /** Marks the button for agents. `false` opts out; a string replaces the sentence. */
  agentConfirm?: boolean | string;
};

/**
 * A hidden value with a button that shows it. The value is read, not pressed: only the eye at its
 * end is a control. Held by default, so the value is on screen no longer than the finger is down;
 * leaving the field, Escape or leaving the page hides it.
 */
function RevealButton({
  label,
  secret,
  masked = MASK,
  mode = "hold",
  revealed: controlled,
  onRevealedChange,
  agentConfirm = true,
  disabled = false,
  className,
  onKeyDown,
  onBlur,
  ...props
}: RevealButtonProps) {
  const messages = useMessages();
  const labelId = React.useId();
  const hintId = React.useId();
  const [own, setOwn] = React.useState(false);
  const revealed = controlled ?? own;
  const holds = mode === "hold";

  const show = (next: boolean) => {
    if (next === revealed || (next && disabled)) return;
    setOwn(next);
    onRevealedChange?.(next);
  };

  // A secret must not stay on a screen that nobody is looking at.
  const hide = React.useRef(() => {});
  React.useEffect(() => {
    hide.current = () => show(false);
  });
  React.useEffect(() => {
    if (!revealed) return;
    const away = () => hide.current();
    window.addEventListener("blur", away);
    document.addEventListener("visibilitychange", away);
    return () => {
      window.removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", away);
    };
  }, [revealed]);

  const confirm =
    agentConfirm === false
      ? undefined
      : typeof agentConfirm === "string"
        ? agentConfirm
        : messages.confirmByPerson;

  return (
    <div
      {...props}
      role="group"
      aria-labelledby={labelId}
      // Takes the focus from a press on the value, so selecting it does not count as leaving.
      tabIndex={-1}
      data-slot="reveal-button"
      data-revealed={revealed ? "" : undefined}
      className={cn(
        "flex w-full min-w-0 items-center justify-between gap-3 rounded-(--ok-radius-control) bg-secondary py-1.5 ps-3 pe-1.5 text-secondary-foreground outline-hidden",
        disabled && "opacity-50",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Escape" && revealed) {
          event.preventDefault();
          event.stopPropagation();
          show(false);
        }
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) show(false);
      }}
    >
      <span className="flex min-w-0 flex-col gap-0.5 text-start">
        <span id={labelId} className="text-xs text-muted-foreground">
          {label}
        </span>
        <bdi dir="ltr" data-slot="reveal-button-value" className="grid font-mono text-sm">
          {/* Keeps the width of the longer of the two without putting the secret in the page. */}
          <span aria-hidden="true" className="invisible [grid-area:1/1]">
            {"0".repeat(Math.max(secret.length, masked.length))}
          </span>
          <span
            key={revealed ? "secret" : "masked"}
            className={cn(
              "truncate text-start [grid-area:1/1]",
              // The blur-in is for a value that arrives, not for the mask at first paint.
              revealed &&
                "transition-[filter,opacity] duration-(--ok-dur-base) ease-(--ok-ease-out) motion-reduce:transition-none starting:opacity-0 starting:blur-sm",
            )}
          >
            {revealed ? secret : masked}
          </span>
        </bdi>
      </span>
      <Button
        variant="ghost"
        size="icon"
        disabled={disabled}
        data-agent-confirm={confirm}
        aria-label={messages.revealShow.replace("{label}", label)}
        aria-pressed={revealed}
        aria-describedby={holds ? hintId : undefined}
        className="shrink-0 select-none [-webkit-touch-callout:none]"
        onPointerDown={(event) => {
          if (!holds || event.button !== 0) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          show(true);
        }}
        onPointerUp={() => holds && show(false)}
        onPointerCancel={() => holds && show(false)}
        onLostPointerCapture={() => holds && show(false)}
        onKeyDown={(event) => {
          if (!holds || (event.key !== " " && event.key !== "Enter")) return;
          event.preventDefault();
          if (!event.repeat) show(true);
        }}
        onKeyUp={(event) => {
          if (!holds || (event.key !== " " && event.key !== "Enter")) return;
          event.preventDefault();
          show(false);
        }}
        onContextMenu={(event) => {
          if (holds) event.preventDefault();
        }}
        onClick={(_event, details) => {
          // A screen reader and an agent cannot hold, so for them a press toggles.
          const cannotHold =
            details.source === "agent" ||
            (details.source === "virtual" && feedbackSource(details.source) !== "pointer");
          if (!holds || cannotHold) show(!revealed);
        }}
      >
        <Icon icon={revealed ? EyeOffIcon : EyeIcon} />
      </Button>
      {holds ? (
        <span id={hintId} className="sr-only">
          {messages.revealHoldHint}
        </span>
      ) : null}
      <span role="status" className="sr-only">
        {revealed ? secret : ""}
      </span>
    </div>
  );
}

export { RevealButton };
export type { RevealButtonProps };
