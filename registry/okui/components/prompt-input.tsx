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
import { FieldLookProvider, flatVariant, useFieldLook } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { StopIcon } from "@/lib/okui/icons/stop";
import { cn } from "@/lib/utils";

// The field a person writes to a model in. It is an Input Group with a Textarea, so it has the
// three looks, the focus mark and the sizes of every field; the pieces around the text (a header
// for attachments, a footer for tools and the send button) are the group's block addons.
//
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
  "onSubmit" | "defaultValue" | "children"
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

/**
 * The field for writing to a model. Put a `PromptInputTextarea` in it, then a
 * `PromptInputHeader` (attachments), and a `PromptInputFooter` with tools and a
 * `PromptInputSubmit`. It is a form, so it sends on Enter and by the button, and a person's text
 * is cleared when it goes. It takes the looks of a field (`variant`, `focusRing`).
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
  variant: ownVariant,
  focusRing: ownRing,
  ...props
}: PromptInputProps) {
  // The group and the textarea in it draw one field: both read the look resolved here.
  const look = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const [inner, setInner] = React.useState(defaultValue);
  const value = given ?? inner;
  const [dragging, setDragging] = React.useState(false);
  const depth = React.useRef(0);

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
    [value, setValue, status, submit, stop, busy, onStop, canSend, disabled, submitOn, onFiles],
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
          depth.current += 1;
          setDragging(true);
        }}
        onDragOver={(event) => {
          if (onFiles && hasFiles(event)) event.preventDefault();
        }}
        onDragLeave={(event) => {
          if (!onFiles || !hasFiles(event)) return;
          depth.current = Math.max(0, depth.current - 1);
          if (depth.current === 0) setDragging(false);
        }}
        onDrop={(event) => {
          if (!onFiles || !hasFiles(event)) return;
          event.preventDefault();
          depth.current = 0;
          setDragging(false);
          const files = Array.from(event.dataTransfer.files);
          if (files.length) onFiles(files);
        }}
      >
        <InputGroup
          fullWidth
          variant={flatVariant(look.variant)}
          focusRing={look.focusRing}
          data-dragging={dragging ? "" : undefined}
          aria-disabled={disabled || undefined}
          className={cn("data-dragging:bg-accent", className)}
          {...props}
        >
          <FieldLookProvider variant={look.variant} focusRing={look.focusRing}>
            {children}
          </FieldLookProvider>
        </InputGroup>
      </form>
    </PromptInputContext.Provider>
  );
}

type PromptInputTextareaProps = Omit<
  TextareaProps,
  "value" | "defaultValue" | "variant" | "focusRing" | "fullWidth"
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
  const { value, setValue, submit, submitOn, onFiles, disabled } = usePromptInput();
  const shared = {
    fullWidth: true,
    value,
    disabled,
    "aria-label": ariaLabel ?? messages.promptInput.label,
    placeholder: placeholder ?? messages.promptInput.placeholder,
    className: cn("min-h-12", className),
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
      className={cn("flex-wrap gap-1.5", className)}
      {...props}
    />
  );
}

function PromptInputFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <InputGroupAddon
      align="block-end"
      data-slot="prompt-input-footer"
      className={cn("justify-between gap-2", className)}
      {...props}
    />
  );
}

/** A row of tools at the start of the footer: attach, model, mode. */
function PromptInputTools({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-tools"
      className={cn("flex min-w-0 items-center gap-1", className)}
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

type PromptInputActionProps = Omit<ButtonProps, "children" | "aria-label"> & {
  /** What the tool is called. Shown as a tooltip and read by a screen reader. */
  label: string;
  /** The icon, an OKUI `Icon`. */
  children: React.ReactNode;
};

/** One icon button in the footer, named by a tooltip. For a button, not a menu: pass `render` for a trigger. */
function PromptInputAction({ label, children, ...props }: PromptInputActionProps) {
  const { disabled } = usePromptInput();
  return (
    <Hint
      label={label}
      control={
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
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

type PromptInputSubmitProps = Omit<ButtonProps, "children" | "type" | "onClick" | "aria-label"> & {
  /** Replaces "Send". */
  sendLabel?: string;
  /** Replaces "Stop". */
  stopLabel?: string;
};

/**
 * Sends, and while a request is on its way stops it. Disabled while the field is empty. It shows an
 * up arrow to send, a spinner while the request waits for its first words and a square while the
 * reply arrives; its name says which.
 */
function PromptInputSubmit({ sendLabel, stopLabel, className, ...props }: PromptInputSubmitProps) {
  const messages = useMessages();
  const { status, stop, canSend, canStop, disabled } = usePromptInput();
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
          size="icon-sm"
          agentConfirm={false}
          disabled={busy ? !canStop || disabled : !canSend}
          onClick={busy ? stop : undefined}
          data-slot="prompt-input-submit"
          data-status={status}
          className={cn("rounded-full", className)}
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
