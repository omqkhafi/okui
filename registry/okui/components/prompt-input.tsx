// SPDX-License-Identifier: Apache-2.0
"use client";

import type { TriggerDefinition } from "@ui-sdk/react/trigger-menu";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon } from "@/components/okui/input";
import { Loader } from "@/components/okui/loader";
import { Textarea, type TextareaProps } from "@/components/okui/textarea";
import {
  TriggerMenu,
  TriggerMenuInput,
  type TriggerMenuProps,
} from "@/components/okui/trigger-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { useFlatFieldLook } from "@/hooks/okui/use-field-look";
import { FieldSizeProvider } from "@/hooks/okui/use-field-size";
import { useMessages } from "@/hooks/okui/use-messages";
import { BUTTON_SIZE, controlSize, fieldStep, type ControlSize } from "@/lib/okui/control";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { StopIcon } from "@/lib/okui/icons/stop";
import { cn } from "@/lib/utils";

// The field a person writes to a model in. It is an Input Group with a Textarea, so it is a flat field
// like the others: `soft` is a fill with no edge, `bare` is the text alone (its focus is the caret, or
// `focusLine`, or `focusRing`), and its sizes are the control ladder's. The pieces around the text (a
// header for attachments, a footer for tools and the send button) are the group's block addons.
//
// The buttons in the footer are Buttons on the same rung as the field: ghost icon buttons for the
// tools and one primary button to send. The parts a header holds (an attachment chip, a context chip)
// are two rungs below the field, which they read from `FieldSizeProvider`. The group draws the box and
// the mark, so the Textarea inside is always `bare`: no fill and no mark of its own.
//
// Component tokens (rule 13):
//   --ok-prompt-input-min   the least height of the text, one and a half rungs of the field

// Enter sends and Shift+Enter makes a line, except while an input method is composing (Arabic,
// Chinese, Japanese and Korean keyboards use Enter to confirm a word) and on a touch screen, where
// Enter makes a line and the button sends. While a reply is on its way the field stays writable,
// and the same button stops it.

/**
 * Where a request stands. `ready`: nothing in flight. `submitted`: sent, nothing back yet.
 * `streaming`: a reply is arriving. `error`: the last one failed, and the field sends again.
 */
type PromptInputStatus = "ready" | "submitted" | "streaming" | "error";

type PromptInputContextValue = {
  step: ControlSize;
  variant: "soft" | "bare";
  value: string;
  setValue: (value: string) => void;
  status: PromptInputStatus;
  submit: () => void;
  stop: () => void;
  canStop: boolean;
  canSend: boolean;
  disabled: boolean;
  submitOn: "enter" | "mod-enter";
  onFiles?: (files: File[]) => void;
};

const PromptInputContext = React.createContext<PromptInputContextValue | null>(null);

function usePromptInput(): PromptInputContextValue {
  const context = React.useContext(PromptInputContext);
  if (!context) throw new Error("Prompt Input parts go inside a <PromptInput>.");
  return context;
}

type PromptInputProps = Omit<
  React.ComponentProps<typeof InputGroup>,
  "onSubmit" | "defaultValue" | "children" | "fullWidth"
> & {
  children?: React.ReactNode;
  /**
   * Called with the text (trimmed) when the person sends. The field is cleared after, unless this
   * returns `false`, which keeps the text, for a request that could not start.
   */
  onSubmit?: (text: string) => void | boolean | Promise<void | boolean>;
  /** The text. Makes the field controlled. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * Where the request stands. `submitted` and `streaming` make the button a Stop button and keep
   * Enter from sending a second one; the field stays writable.
   */
  status?: PromptInputStatus;
  /** Called when the person presses Stop. Without it the Stop button is disabled. */
  onStop?: () => void;
  /** `enter` (default): Enter sends, Shift+Enter makes a line. `mod-enter`: Cmd or Ctrl+Enter sends. */
  submitOn?: "enter" | "mod-enter";
  /** Lets an empty field send, for a message that is only attachments. */
  allowEmpty?: boolean;
  /** Called with files that are pasted into the field or dropped on it. */
  onFiles?: (files: File[]) => void;
  /** Turns the whole field off, the send button included. */
  disabled?: boolean;
};

const BUSY: PromptInputStatus[] = ["submitted", "streaming"];

// The least height of the text at each rung: one and a half times the field's control height, written
// in full so Tailwind finds each class.
const MIN: Record<ControlSize, string> = {
  xs: "[--ok-prompt-input-min:calc(var(--ok-control-xs)*1.5)]",
  sm: "[--ok-prompt-input-min:calc(var(--ok-control-sm)*1.5)]",
  md: "[--ok-prompt-input-min:calc(var(--ok-control-md)*1.5)]",
  lg: "[--ok-prompt-input-min:calc(var(--ok-control-lg)*1.5)]",
  xl: "[--ok-prompt-input-min:calc(var(--ok-control-xl)*1.5)]",
  "2xl": "[--ok-prompt-input-min:calc(var(--ok-control-2xl)*1.5)]",
};

// A bare field has no side padding, and nor do the rows around its text.
const BARE_EDGE = "group-data-[variant=bare]/input-group:px-0";

/**
 * The field for writing to a model. Put a `PromptInputTextarea` in it, then a
 * `PromptInputHeader` (attachments), and a `PromptInputFooter` with tools and a
 * `PromptInputSubmit`. It is a form, so it sends on Enter and by the button, and a person's text
 * is cleared when it goes. It is a flat field: `variant` is `soft` (default) or `bare`, and it takes
 * `size`, `focusRing` and `focusLine` as every field does.
 */
function PromptInput({
  children,
  onSubmit,
  value: given,
  defaultValue = "",
  onValueChange,
  status = "ready",
  onStop,
  submitOn = "enter",
  allowEmpty = false,
  onFiles,
  disabled = false,
  className,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  ...props
}: PromptInputProps) {
  const { variant, focusRing } = useFlatFieldLook({ variant: ownVariant, focusRing: ownRing });
  const step = fieldStep(size ?? undefined);
  const [inner, setInner] = React.useState(defaultValue);
  const value = given ?? inner;
  const [dragging, setDragging] = React.useState(false);
  const entered = React.useRef(0);

  const setValue = React.useCallback(
    (next: string) => {
      if (given === undefined) setInner(next);
      onValueChange?.(next);
    },
    [given, onValueChange],
  );

  const busy = BUSY.includes(status);
  const canSend = !disabled && !busy && (allowEmpty || value.trim().length > 0);
  const latest = React.useRef({ value, onSubmit, canSend, setValue, onStop });
  React.useEffect(() => {
    latest.current = { value, onSubmit, canSend, setValue, onStop };
  });

  const submit = React.useCallback(() => {
    const now = latest.current;
    if (!now.canSend) return;
    const text = now.value.trim();
    const result = now.onSubmit?.(text);
    if (result === false) return;
    now.setValue("");
  }, []);
  const stop = React.useCallback(() => latest.current.onStop?.(), []);

  const context = React.useMemo<PromptInputContextValue>(
    () => ({
      step,
      variant,
      value,
      setValue,
      status,
      submit,
      stop,
      canStop: busy && Boolean(onStop),
      canSend,
      disabled,
      submitOn,
      onFiles,
    }),
    [
      step,
      variant,
      value,
      setValue,
      status,
      submit,
      stop,
      busy,
      onStop,
      canSend,
      disabled,
      submitOn,
      onFiles,
    ],
  );

  const hasFiles = (event: React.DragEvent) => event.dataTransfer.types.includes("Files");

  return (
    <PromptInputContext.Provider value={context}>
      <form
        data-slot="prompt-input"
        data-status={status}
        className="w-full"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        onDragEnter={(event) => {
          if (!onFiles || !hasFiles(event)) return;
          entered.current += 1;
          setDragging(true);
        }}
        onDragOver={(event) => {
          if (onFiles && hasFiles(event)) event.preventDefault();
        }}
        onDragLeave={(event) => {
          if (!onFiles || !hasFiles(event)) return;
          entered.current = Math.max(0, entered.current - 1);
          if (entered.current === 0) setDragging(false);
        }}
        onDrop={(event) => {
          if (!onFiles || !hasFiles(event)) return;
          event.preventDefault();
          entered.current = 0;
          setDragging(false);
          const files = Array.from(event.dataTransfer.files);
          if (files.length) onFiles(files);
        }}
      >
        <InputGroup
          fullWidth
          size={size}
          variant={variant}
          focusRing={focusRing}
          data-dragging={dragging ? "" : undefined}
          aria-disabled={disabled || undefined}
          className={cn(
            // A composer holds rows, so it rounds like a surface, not like a one-line control.
            "rounded-(--ok-radius-surface) data-dragging:bg-(--ok-fill-3)",
            MIN[step],
            className,
          )}
          {...props}
        >
          <FieldSizeProvider value={step}>{children}</FieldSizeProvider>
        </InputGroup>
      </form>
    </PromptInputContext.Provider>
  );
}

type PromptInputTextareaProps = Omit<
  TextareaProps,
  "value" | "defaultValue" | "variant" | "focusRing" | "focusLine" | "fullWidth" | "size"
> & {
  /**
   * Suggestions that open at the caret when a trigger is typed: `/` for commands and `@` for
   * files or people, for example. Each is `{ char, items }` as on Trigger Menu. While the list is
   * open Enter and Tab choose a suggestion and nothing is sent; once it is closed Enter sends.
   */
  triggers?: TriggerDefinition<string>[];
  /** Called when a suggestion is chosen, with its value and the details Trigger Menu gives. */
  onSelect?: TriggerMenuProps<string>["onSelect"];
};

function isComposing(event: React.KeyboardEvent) {
  return event.nativeEvent.isComposing || event.keyCode === 229;
}

/**
 * The text. It grows with what is written, takes the direction of its own letters, and is named
 * and has a placeholder from the page's language unless you give them.
 */
function PromptInputTextarea({
  placeholder,
  "aria-label": ariaLabel,
  onKeyDown,
  onPaste,
  className,
  triggers,
  onSelect,
  ...props
}: PromptInputTextareaProps) {
  const messages = useMessages();
  const { value, setValue, submit, submitOn, onFiles, disabled, step, variant } = usePromptInput();
  const shared = {
    fullWidth: true,
    // The group draws the box and the mark; the text is the text alone, set in from the group's edge.
    variant: "bare" as const,
    focusRing: false,
    size: step === "md" ? ("default" as const) : step,
    value,
    disabled,
    "aria-label": ariaLabel ?? messages.promptInput.label,
    placeholder: placeholder ?? messages.promptInput.placeholder,
    className: cn(
      "min-h-(--ok-prompt-input-min)",
      variant === "soft" && controlSize(step).px,
      className,
    ),
    onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => setValue(event.target.value),
    onKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.key !== "Enter" || isComposing(event)) return;
      // While a list of suggestions is open at the caret, Enter chooses from it (Trigger Menu marks
      // the field with data-open), so it must not also send.
      if (event.currentTarget.hasAttribute("data-open")) return;
      const modifier = event.metaKey || event.ctrlKey;
      // On a touch screen Enter is a new line and the button sends.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      const sends = submitOn === "enter" ? !event.shiftKey && !modifier && !touch : modifier;
      if (!sends) return;
      event.preventDefault();
      submit();
    },
    onPaste: (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
      onPaste?.(event);
      if (event.defaultPrevented || !onFiles) return;
      const files = Array.from(event.clipboardData.files);
      if (!files.length) return;
      event.preventDefault();
      onFiles(files);
    },
    ...props,
  };
  if (triggers && triggers.length > 0) {
    // The field's own submit event is not Trigger Menu's: the form sends, and Enter is handled above.
    const { onSubmit: _own, ...field } = shared as typeof shared & { onSubmit?: unknown };
    return (
      <TriggerMenu<string> triggers={triggers} onSelect={onSelect} autoHighlight>
        <TriggerMenuInput {...(field as React.ComponentProps<typeof TriggerMenuInput>)} />
      </TriggerMenu>
    );
  }
  return <Textarea {...shared} />;
}

function PromptInputHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <InputGroupAddon
      align="block-start"
      data-slot="prompt-input-header"
      className={cn("flex-wrap", BARE_EDGE, className)}
      {...props}
    />
  );
}

function PromptInputFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <InputGroupAddon
      align="block-end"
      data-slot="prompt-input-footer"
      className={cn("justify-between", BARE_EDGE, className)}
      {...props}
    />
  );
}

/** A row of tools at the start of the footer: attach, model, mode. */
function PromptInputTools({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-tools"
      className={cn("flex min-w-0 items-center gap-(--ok-space-stack-xs)", className)}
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

type PromptInputActionProps = Omit<ButtonProps, "children" | "aria-label" | "variant" | "size"> & {
  /** What the tool is called. Shown as a tooltip and read by a screen reader. */
  label: string;
  /** The icon, an OKUI `Icon`. */
  children: React.ReactNode;
};

/**
 * One icon button in the footer, named by a tooltip: a ghost Button at the field's rung. For a
 * button, not a menu: pass `render` for a trigger.
 */
function PromptInputAction({ label, children, ...props }: PromptInputActionProps) {
  const { disabled, step } = usePromptInput();
  return (
    <Hint
      label={label}
      control={
        <Button
          type="button"
          variant="ghost"
          size={BUTTON_SIZE[step].icon}
          agentConfirm={false}
          disabled={disabled}
          {...props}
        />
      }
    >
      {children}
    </Hint>
  );
}

type PromptInputSubmitProps = Omit<
  ButtonProps,
  "children" | "type" | "onClick" | "aria-label" | "variant" | "size"
> & {
  /** Replaces "Send". */
  sendLabel?: string;
  /** Replaces "Stop". */
  stopLabel?: string;
};

/**
 * Sends, and while a request is on its way stops it: the one primary Button of the field, at the
 * field's rung. Disabled while the field is empty. It shows an up arrow to send, a spinner while the
 * request waits for its first words and a square while the reply arrives; its name says which.
 */
function PromptInputSubmit({ sendLabel, stopLabel, ...props }: PromptInputSubmitProps) {
  const messages = useMessages();
  const { status, stop, canSend, canStop, disabled, step } = usePromptInput();
  const busy = BUSY.includes(status);
  const label = busy
    ? (stopLabel ?? messages.promptInput.stop)
    : (sendLabel ?? messages.promptInput.send);
  return (
    <Hint
      label={label}
      control={
        <Button
          type={busy ? "button" : "submit"}
          size={BUTTON_SIZE[step].icon}
          agentConfirm={false}
          disabled={busy ? !canStop || disabled : !canSend}
          onClick={busy ? stop : undefined}
          data-status={status}
          {...props}
        />
      }
    >
      {status === "submitted" ? (
        <Loader aria-hidden size="sm" />
      ) : (
        <Icon icon={busy ? StopIcon : ArrowUpIcon} />
      )}
    </Hint>
  );
}

export {
  PromptInput,
  PromptInputAction,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInput,
};
export type {
  PromptInputActionProps,
  PromptInputProps,
  PromptInputStatus,
  PromptInputSubmitProps,
  PromptInputTextareaProps,
};
