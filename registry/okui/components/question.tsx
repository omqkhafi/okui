// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Checkbox, CheckboxGroup } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { Radio, RadioItem } from "@/components/okui/radio";
import { Textarea } from "@/components/okui/textarea";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useKeepFocus } from "@/hooks/okui/use-keep-focus";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckIcon } from "@/lib/okui/icons/check";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";
import { ShieldCheckIcon } from "@/lib/okui/icons/shield-check";
import { UndoIcon } from "@/lib/okui/icons/undo";
import { TONE } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

// A question the model asks a person in the middle of its work, with choices to pick from and, if
// you allow it, words of their own. It is not a step the agent takes, so it sits in the conversation
// and not in a Trace. Once it is answered it folds into one quiet line that keeps the answer. It
// decides nothing: you hear the answer in a callback and carry it out.
//
// It also covers a decision that is not a yes or a no: each choice can carry a risk and a
// recommendation, `instant` makes a press (or its number key) the answer, and the line that keeps
// the answer can offer Undo for a few seconds.
//
// Flat, and by where it sits (layer rules 4 to 6 of docs/design-system.md): on the page it is `soft`,
// one panel of a fill step; inside a card, a popover or any surface it is `bare`, with no panel at all,
// so the choices sit straight on that surface and nothing is a box in a box in a box. A choice is a
// mark first, a filled radio dot or a check at 3:1 or more; the row then steps one fill deeper and sets
// its label at weight 500. It never turns into an inverted block. A risk is said in words and drawn in
// the ink of its tone, never by color alone.

/** How risky a choice is. Said in words and drawn with an icon, never by color alone. */
type QuestionRisk = "low" | "medium" | "high";

type QuestionOption = {
  /** What you get back when this choice is picked. Unique in the question. */
  value: string;
  /** What the person reads. */
  label: React.ReactNode;
  /** A line under the label, to tell a choice from its neighbors. */
  description?: React.ReactNode;
  /** How risky this choice is, written beside it and kept in the line once it is answered. */
  risk?: QuestionRisk;
  /** Marks the choice the model suggests. */
  recommended?: boolean;
};

/** What the person answered: the `value` of each choice picked, and the words they wrote if any. */
type QuestionAnswer = { values: string[]; text?: string };

/**
 * `soft` draws its own panel, for a Question that sits on the page. `bare` draws none: the choices
 * sit straight on the surface around it, as inside a Card (layer rule 5 of docs/design-system.md).
 */
type QuestionVariant = "soft" | "bare";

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
  /**
   * `soft` (the default) puts the question in a panel of its own. `bare` leaves the panel out, for a
   * Question inside a card, a popover or any surface: a panel in a card would be a box in a box.
   */
  variant?: QuestionVariant;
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
  /**
   * One press answers: each choice is a button with its number, and pressing 1 to 9 inside the
   * question chooses too, with no Send button. For one choice from a few; `multiple`, `other` and
   * free text are not used with it. Each button carries `data-agent-confirm`.
   */
  instant?: boolean;
  /** Called when a person undoes an answer. Shows Undo in the line that keeps it. */
  onUndo?: (answer: QuestionAnswer) => void;
  /** How long Undo stays, in seconds. Without it, Undo stays as long as the line is shown. */
  undoSeconds?: number;
};

const RISK_ICON = { low: ShieldCheckIcon, medium: AlertIcon, high: AlertCircleIcon } as const;
const RISK_TONE = {
  low: "text-muted-foreground",
  medium: TONE.warning.ink,
  high: TONE.destructive.ink,
} as const;
const RISK_RANK = { low: 1, medium: 2, high: 3 } as const;

function Risk({ risk }: { risk: QuestionRisk }) {
  const copy = useMessages().question;
  return (
    <span
      data-slot="question-risk"
      data-risk={risk}
      className={cn("inline-flex shrink-0 items-center gap-1 text-xs", RISK_TONE[risk])}
    >
      <Icon icon={RISK_ICON[risk]} aria-hidden className="size-3.5" />
      {copy.risk[risk]}
    </span>
  );
}

// A choice's row: a step of the fill at rest and one deeper when it is picked, so the same two steps
// read on the page, in a card and in a popover. Hover is the state overlay of every control.
const ROW = [
  "group/question-row relative rounded-(--ok-radius-control) bg-(--ok-fill-1) p-3",
  "transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "ok-hover [--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]",
  "has-data-checked:bg-(--ok-fill-2)",
].join(" ");

// What the question draws around itself. `bare` is no box at all.
const PANEL: Record<QuestionVariant, string> = {
  soft: "rounded-(--ok-radius-surface) bg-(--ok-fill-1) p-3",
  bare: "",
};

const nameOf = (option: QuestionOption) =>
  typeof option.label === "string" ? option.label : option.value;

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
  variant = "soft",
  state = "asking",
  answer,
  onSubmit,
  onSkip,
  disabled,
  instant = false,
  onUndo,
  undoSeconds,
  className,
  onKeyDown,
  ref,
  ...props
}: QuestionProps) {
  const messages = useMessages();
  const copy = messages.question;
  const locale = useLocale();
  const id = React.useId();
  const [announce, setAnnounce] = React.useState("");
  const [left, setLeft] = React.useState<number>();
  const live = instant || onUndo !== undefined;
  const status = live ? (
    <span role="status" data-slot="question-status" className="sr-only">
      {announce}
    </span>
  ) : null;

  // The Undo window counts down while the answer is shown. Its state is cleared when it ends.
  const answered = state === "answered";
  React.useEffect(() => {
    if (!answered || undoSeconds === undefined) return;
    const end = Date.now() + undoSeconds * 1000;
    const timer = window.setInterval(() => {
      setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    }, 250);
    return () => {
      window.clearInterval(timer);
      setLeft(undefined);
    };
  }, [answered, undoSeconds]);
  const number = new Intl.NumberFormat(`${locale}-u-nu-latn`);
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

  // The button that sent the answer goes with the question, and Undo goes when its time is up.
  const root = useComposedRefs(ref, useKeepFocus(`${state}:${left === 0}`));

  if (state !== "asking") {
    const ok = state === "answered";
    const chosen = (answer?.values ?? []).map(
      (value) => options.find((option) => option.value === value)?.label ?? value,
    );
    const words = answer?.text?.trim();
    const parts = [...chosen, ...(words ? [words] : [])];
    const risk = (answer?.values ?? [])
      .map((value) => options.find((option) => option.value === value)?.risk)
      .reduce<QuestionRisk | undefined>(
        (top, next) => (next && (!top || RISK_RANK[next] > RISK_RANK[top]) ? next : top),
        undefined,
      );
    const canUndo = ok && onUndo !== undefined && (undoSeconds === undefined || left !== 0);
    return (
      <>
        {status}
        <div
          ref={root}
          data-slot="question"
          data-state={state}
          className={cn(
            "rounded-(--ok-radius-control) ok-focus-ring",
            "ok-text flex min-w-0 flex-wrap items-start gap-x-2 gap-y-1 text-sm leading-6 text-muted-foreground",
            className,
          )}
          {...props}
        >
          <Icon
            icon={ok ? CheckIcon : HelpCircleIcon}
            aria-hidden
            className="mt-1 size-4 shrink-0"
          />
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
          {ok && risk ? <Risk risk={risk} /> : null}
          {canUndo ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              agentConfirm={false}
              disabled={disabled}
              className="-my-1"
              onClick={() => {
                setAnnounce(copy.undone);
                onUndo?.(answer ?? { values: [] });
              }}
            >
              <Icon icon={UndoIcon} aria-hidden className="size-3.5" />
              {copy.undo}
              {undoSeconds !== undefined ? (
                <bdi dir="ltr" className="tabular-nums text-muted-foreground">
                  {number.format(left ?? undoSeconds)}
                </bdi>
              ) : null}
            </Button>
          ) : null}
        </div>
      </>
    );
  }

  // One press answers. The choice is sent as it is, in the same shape as a sent form.
  const choose = (option: QuestionOption) => {
    if (disabled) return;
    setAnnounce(copy.chose(nameOf(option)));
    onSubmit?.({ values: [option.value] });
  };
  const keys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!instant || event.defaultPrevented || disabled) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = Number(event.key) - 1;
    const option = Number.isInteger(index) && index >= 0 ? options[index] : undefined;
    if (!option) return;
    event.preventDefault();
    choose(option);
  };
  const buttons = (
    <div className="flex min-w-0 flex-col gap-1.5">
      {options.map((option, index) => (
        <Button
          key={option.value}
          type="button"
          variant="secondary"
          agentConfirm={false}
          disabled={disabled}
          aria-keyshortcuts={index < 9 ? String(index + 1) : undefined}
          data-agent-confirm={messages.confirmByPerson}
          data-recommended={option.recommended ? "" : undefined}
          className="h-auto min-h-(--ok-row-lg) w-full min-w-0 justify-start gap-3 py-2 text-start font-normal *:data-[slot=button-content]:w-full *:data-[slot=button-content]:justify-start *:data-[slot=button-content]:gap-3"
          onClick={() => choose(option)}
        >
          {/* The number is plain ink, not a chip: a chip in a button in a card is a box in a box in a box. */}
          {index < 9 ? (
            <kbd
              aria-hidden
              className="inline-flex size-5 shrink-0 items-center justify-center font-mono text-xs tabular-nums text-muted-foreground"
            >
              {number.format(index + 1)}
            </kbd>
          ) : null}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="ok-text flex flex-wrap items-center gap-x-2 font-medium">
              {option.label}
              {option.recommended ? (
                <span className="text-xs font-normal text-muted-foreground">
                  {copy.recommended}
                </span>
              ) : null}
            </span>
            {option.description ? (
              <span className="ok-text whitespace-normal text-muted-foreground">
                {option.description}
              </span>
            ) : null}
          </span>
          {option.risk ? <Risk risk={option.risk} /> : null}
        </Button>
      ))}
    </div>
  );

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

  // A choice is a mark first, a filled radio dot or a check, and the row steps one fill deeper and
  // sets its label at weight 500 (layer rule 6). It never turns into an inverted block.
  const row = (value: string, label: React.ReactNode, hint?: React.ReactNode) => (
    <Field key={value} orientation="horizontal" data-question-row="" className={ROW}>
      {multiple ? (
        <Checkbox value={value} disabled={disabled} />
      ) : (
        <RadioItem value={value} disabled={disabled} />
      )}
      <FieldContent className="gap-0">
        <FieldLabel className="font-normal after:absolute after:inset-0 group-has-data-checked/question-row:font-medium">
          {label}
        </FieldLabel>
        {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      </FieldContent>
    </Field>
  );
  // A plain choice says its risk and recommendation in its description, beside the words.
  const hint = (option: QuestionOption) =>
    option.description || option.risk || option.recommended ? (
      <span className="flex flex-wrap items-center gap-x-2">
        {option.description}
        {option.recommended ? <span className="text-xs">{copy.recommended}</span> : null}
        {option.risk ? <Risk risk={option.risk} /> : null}
      </span>
    ) : undefined;
  const rows = [
    ...options.map((option) => row(option.value, option.label, hint(option))),
    ...(other ? [row(OTHER, copy.other)] : []),
  ];
  const labelled = `${id}-title`;

  return (
    <>
      {status}
      <div
        ref={root}
        role="group"
        aria-labelledby={labelled}
        aria-describedby={description ? `${id}-description` : undefined}
        data-slot="question"
        data-state={state}
        data-variant={variant}
        className={cn(
          "flex min-w-0 flex-col gap-3 text-sm ok-focus-ring",
          PANEL[variant],
          className,
        )}
        onKeyDown={keys}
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
        {instant && !free ? (
          buttons
        ) : free ? null : multiple ? (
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
        {otherOn && !instant ? (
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
          {instant ? null : (
            <Button
              type="button"
              size="sm"
              agentConfirm={false}
              disabled={disabled || !ready}
              onClick={send}
            >
              {copy.submit}
            </Button>
          )}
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
    </>
  );
}

export { Question };
export type {
  QuestionAnswer,
  QuestionOption,
  QuestionProps,
  QuestionRisk,
  QuestionState,
  QuestionVariant,
};
