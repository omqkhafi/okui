// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Checkbox, CheckboxGroup } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { Radio, RadioItem } from "@/components/okui/radio";
import { Textarea } from "@/components/okui/textarea";
import { useMessages } from "@/hooks/okui/use-messages";
import { CheckIcon } from "@/lib/okui/icons/check";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";
import { cn } from "@/lib/utils";

// A question the model asks a person in the middle of its work, with choices to pick from and, if
// you allow it, words of their own. It is not a step the agent takes, so it sits in the conversation
// and not in a Trace. Once it is answered it folds into one quiet line that keeps the answer. It
// decides nothing: you hear the answer in a callback and carry it out.

type QuestionOption = {
  /** What you get back when this choice is picked. Unique in the question. */
  value: string;
  /** What the person reads. */
  label: React.ReactNode;
  /** A line under the label, to tell a choice from its neighbors. */
  description?: React.ReactNode;
};

/** What the person answered: the `value` of each choice picked, and the words they wrote if any. */
type QuestionAnswer = { values: string[]; text?: string };

/** `asking` waits for a person. `answered` and `skipped` show how it ended, as a line. */
type QuestionState = "asking" | "answered" | "skipped";

type QuestionProps = Omit<React.ComponentProps<"div">, "title" | "children" | "onSubmit"> & {
  /** The question itself, such as "Which framework should I use?". */
  title: React.ReactNode;
  /** More about why it is asked or what each choice leads to. */
  description?: React.ReactNode;
  /** The choices. Without any, the person answers in their own words. */
  options?: QuestionOption[];
  /** Lets the person pick more than one choice. */
  multiple?: boolean;
  /** Adds a last choice, "Other", that opens a field for the person's own words. */
  other?: boolean;
  /** `asking` (the default) asks. `answered` and `skipped` show how it ended. */
  state?: QuestionState;
  /** The answer to show once `state` is `answered`. */
  answer?: QuestionAnswer;
  /** Called with the answer when the person sends it. */
  onSubmit?: (answer: QuestionAnswer) => void;
  /** Called when the person leaves it unanswered. The Skip button is drawn only with this. */
  onSkip?: () => void;
  /** Turns the controls off, such as while your answer is on its way. */
  disabled?: boolean;
};

// The value of the "Other" choice. A choice of yours cannot take it: it is not a legal `value`.
const OTHER = "\u0000other";

/**
 * Asks a person something with `title`, and `options` to pick from. They send it with the button,
 * and you hear `onSubmit({ values, text })`. When it is answered set `state` to `answered` and pass
 * the `answer`: it folds into a line. A new question is a new `key`, so the choices start empty.
 */
function Question({
  title,
  description,
  options = [],
  multiple = false,
  other = false,
  state = "asking",
  answer,
  onSubmit,
  onSkip,
  disabled,
  className,
  ...props
}: QuestionProps) {
  const messages = useMessages();
  const copy = messages.question;
  const id = React.useId();
  const [single, setSingle] = React.useState<string | null>(null);
  const [many, setMany] = React.useState<string[]>([]);
  const [text, setText] = React.useState("");
  const field = React.useRef<HTMLTextAreaElement>(null);
  const free = options.length === 0;
  const picked = multiple ? many : single === null ? [] : [single];
  const otherOn = free || picked.includes(OTHER);

  // Pick "Other" and the cursor goes to the field that opened, but not when it was there at first.
  const seen = React.useRef(false);
  React.useEffect(() => {
    if (seen.current && otherOn && !free) field.current?.focus();
    seen.current = true;
  }, [otherOn, free]);

  if (state !== "asking") {
    const ok = state === "answered";
    const chosen = (answer?.values ?? []).map(
      (value) => options.find((option) => option.value === value)?.label ?? value,
    );
    const words = answer?.text?.trim();
    const parts = [...chosen, ...(words ? [words] : [])];
    return (
      <div
        data-slot="question"
        data-state={state}
        className={cn(
          "ok-text flex min-w-0 items-start gap-2 text-sm leading-6 text-muted-foreground",
          className,
        )}
        {...props}
      >
        <Icon icon={ok ? CheckIcon : HelpCircleIcon} aria-hidden className="mt-1 size-4 shrink-0" />
        <span className="min-w-0">
          <span>{title}</span>
          <span className="shrink-0 text-xs"> · {ok ? copy.answered : copy.skipped}</span>
          {ok && parts.length > 0 ? (
            <span dir="auto" className="block font-medium text-foreground">
              {parts.map((part, index) => (
                <React.Fragment key={index}>
                  {index > 0 ? copy.join : null}
                  {part}
                </React.Fragment>
              ))}
            </span>
          ) : null}
        </span>
      </div>
    );
  }

  const written = text.trim().length > 0;
  const ready = free ? written : picked.length > 0 && (!otherOn || written);
  const send = () => {
    if (!ready || disabled) return;
    // In the order of the options, not of the clicks.
    const values = options.map((option) => option.value).filter((value) => picked.includes(value));
    const answerOut: QuestionAnswer = { values };
    if (otherOn) answerOut.text = text.trim();
    onSubmit?.(answerOut);
  };

  const row = (value: string, label: React.ReactNode, hint?: React.ReactNode) => (
    <Field key={value} orientation="horizontal">
      {multiple ? (
        <Checkbox value={value} disabled={disabled} />
      ) : (
        <RadioItem value={value} disabled={disabled} />
      )}
      <FieldContent className="gap-0">
        <FieldLabel>{label}</FieldLabel>
        {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      </FieldContent>
    </Field>
  );
  const rows = [
    ...options.map((option) => row(option.value, option.label, option.description)),
    ...(other ? [row(OTHER, copy.other)] : []),
  ];
  const labelled = `${id}-title`;

  return (
    <div
      role="group"
      aria-labelledby={labelled}
      aria-describedby={description ? `${id}-description` : undefined}
      data-slot="question"
      data-state={state}
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-(--ok-radius-surface) bg-muted p-3 text-sm",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-start gap-2">
        <Icon
          icon={HelpCircleIcon}
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p id={labelled} role="alert" className="ok-text font-medium">
            {title}
          </p>
          {description ? (
            <div id={`${id}-description`} className="ok-text text-muted-foreground">
              {description}
            </div>
          ) : null}
        </div>
      </div>
      {free ? null : multiple ? (
        <CheckboxGroup
          aria-labelledby={labelled}
          value={many}
          onValueChange={(next) => setMany(next.map(String))}
          className="gap-2"
        >
          {rows}
        </CheckboxGroup>
      ) : (
        <Radio
          aria-labelledby={labelled}
          value={single}
          onValueChange={(next) =>
            setSingle(next === null || next === undefined ? null : String(next))
          }
          className="gap-2"
        >
          {rows}
        </Radio>
      )}
      {otherOn ? (
        <Textarea
          ref={field}
          fullWidth
          value={text}
          disabled={disabled}
          placeholder={copy.otherPlaceholder}
          aria-label={free ? undefined : copy.otherLabel}
          aria-labelledby={free ? labelled : undefined}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              send();
            }
          }}
        />
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          agentConfirm={false}
          disabled={disabled || !ready}
          onClick={send}
        >
          {copy.submit}
        </Button>
        {onSkip ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            agentConfirm={false}
            disabled={disabled}
            onClick={() => onSkip()}
          >
            {copy.skip}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export { Question };
export type { QuestionAnswer, QuestionOption, QuestionProps, QuestionState };
