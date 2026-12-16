// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui field component.
//
// MIT License
//
// Copyright (c) 2023 shadcn
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
"use client";

import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldGroup as FieldGroupPrimitive,
  FieldLabel as FieldLabelPrimitive,
  FieldLegend as FieldLegendPrimitive,
  FieldSet as FieldSetPrimitive,
} from "@ui-sdk/react/field";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { labelClassName } from "@/components/okui/label";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { CheckIcon } from "@/lib/okui/icons/check";
import { DURATION, SPRING_SWAP } from "@/lib/okui/motion";
import { controlIn, validityText, type ValidityKey } from "@/lib/okui/validity";
import { cn } from "@/lib/utils";

// What a part below a Field needs to know about it: whether its value passes (once validation is
// shown), and where it is, so an error can read the control it is about.
type FieldContextValue = { valid: boolean; root: React.RefObject<HTMLDivElement | null> };
const FieldContext = React.createContext<FieldContextValue>({
  valid: false,
  root: { current: null },
});

// The distance a field keeps between its parts. An error that appears takes this space with it,
// and gives it back when it leaves, so nothing is left behind when it is gone.
// Component token (rule 13): `--ok-field-line` is the height of one line of the label, which a
// control beside it centers on. It is the label's step of the type scale; Arabic text sets its own
// taller line (`ok-text`), so there the variable follows it.
const fieldVariants = cva(
  "group/field flex w-full gap-3 [--ok-field-line:calc(var(--ok-text-sm)*var(--ok-leading-sm))] [&:lang(ar)]:[--ok-field-line:calc(var(--ok-text-sm)*var(--ok-leading-sm-ar))]",
  {
    variants: {
      orientation: {
        vertical: "flex-col",
        // The control comes first in the markup, so it sits at the inline-start in both directions.
        // With text beside it (a label and a description), the control sits on the first line of the
        // text, centered on it, whatever its size: the margin is half of what the line has over it.
        horizontal: [
          "flex-row items-center *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:items-start",
          "has-[>[data-slot=field-content]]:*:data-[slot=checkbox]:mt-[max(0px,calc((var(--ok-field-line)-var(--ok-choice-size,var(--ok-choice-size-md)))/2))]",
          "has-[>[data-slot=field-content]]:*:data-[slot=radio]:mt-[max(0px,calc((var(--ok-field-line)-var(--ok-choice-size,var(--ok-choice-size-md)))/2))]",
          "has-[>[data-slot=field-content]]:*:data-[slot=switch]:mt-[max(0px,calc((var(--ok-field-line)-var(--ok-switch-height))/2))]",
        ].join(" "),
        // A column, and a row once the group around it is wide enough: it follows the form, not the
        // viewport. It needs a FieldGroup, which is the container.
        responsive: [
          "flex-col @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:data-[slot=field-label]:flex-auto @md/field-group:has-[>[data-slot=field-content]]:items-start",
          "@md/field-group:has-[>[data-slot=field-content]]:*:data-[slot=checkbox]:mt-[max(0px,calc((var(--ok-field-line)-var(--ok-choice-size,var(--ok-choice-size-md)))/2))]",
          "@md/field-group:has-[>[data-slot=field-content]]:*:data-[slot=radio]:mt-[max(0px,calc((var(--ok-field-line)-var(--ok-choice-size,var(--ok-choice-size-md)))/2))]",
          "@md/field-group:has-[>[data-slot=field-content]]:*:data-[slot=switch]:mt-[max(0px,calc((var(--ok-field-line)-var(--ok-switch-height))/2))]",
        ].join(" "),
      },
    },
    defaultVariants: { orientation: "vertical" },
  },
);

type Orientation = NonNullable<VariantProps<typeof fieldVariants>["orientation"]>;

type FieldProps = Omit<React.ComponentProps<typeof FieldPrimitive>, "className" | "render"> & {
  className?: string;
  orientation?: Orientation;
};

function FieldRoot({ valid, ref, ...props }: React.ComponentProps<"div"> & { valid: boolean }) {
  const root = React.useRef<HTMLDivElement>(null);
  const composed = useComposedRefs(ref, root);
  const value = React.useMemo(() => ({ valid, root }), [valid]);
  return (
    <FieldContext.Provider value={value}>
      <div ref={composed} {...props} />
    </FieldContext.Provider>
  );
}

/**
 * A control with its label, description and errors. `name`, `disabled` and `invalid` are its main
 * props: the wiring (ids, `aria-describedby`, `aria-invalid`) and the validity come from UI SDK.
 * Set `invalid` to `undefined` to give the field back to the browser's own validation.
 */
function Field({ className, orientation = "vertical", ...props }: FieldProps) {
  return (
    <FieldPrimitive
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      render={(rendered, state) => <FieldRoot {...rendered} valid={state.valid} />}
      {...props}
    />
  );
}

function FieldSet({
  className,
  ...props
}: Omit<React.ComponentProps<typeof FieldSetPrimitive>, "className"> & { className?: string }) {
  return <FieldSetPrimitive className={cn("flex min-w-0 flex-col gap-6", className)} {...props} />;
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: Omit<React.ComponentProps<typeof FieldLegendPrimitive>, "className"> & {
  className?: string;
  variant?: "legend" | "label";
}) {
  return (
    <FieldLegendPrimitive
      data-variant={variant}
      className={cn(
        "ok-text mb-3 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base",
        className,
      )}
      {...props}
    />
  );
}

// A group is a container, so a responsive Field inside it answers to its width.
function FieldGroup({
  className,
  ...props
}: Omit<React.ComponentProps<typeof FieldGroupPrimitive>, "className"> & { className?: string }) {
  return (
    <FieldGroupPrimitive
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-7 *:data-[slot=field-group]:gap-4",
        className,
      )}
      {...props}
    />
  );
}

// Several lines of text beside one control, such as a label with its description.
function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "group/field-content flex flex-1 flex-col gap-1 *:data-[slot=field-description]:ok-step-xs",
        className,
      )}
      {...props}
    />
  );
}

type FieldLabelProps = Omit<
  React.ComponentProps<typeof FieldLabelPrimitive>,
  "className" | "children"
> & {
  className?: string;
  children?: React.ReactNode;
  /** Adds "(optional)" after the text, in the language of the page. Optional fields are not marked by default. */
  optional?: boolean;
};

// The look of Label. The asterisk of a required field is drawn from `data-required`, which the
// field sets when its control is required, so the label needs no prop for it.
function FieldLabel({ className, optional, children, ...props }: FieldLabelProps) {
  const messages = useMessages();
  return (
    <FieldLabelPrimitive
      className={cn(
        labelClassName,
        "leading-(--ok-field-line,1.25rem) data-invalid:text-destructive",
        className,
      )}
      {...props}
    >
      {children}
      {optional ? (
        <span data-slot="field-optional" className="font-normal text-muted-foreground">
          {messages.fieldOptional}
        </span>
      ) : null}
    </FieldLabelPrimitive>
  );
}

// A line of text that sits beside a control and is not its label, such as the name of a choice
// in a card. It is a slot of its own, so a label's click and name do not apply to it.
function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-title"
      className={cn(
        "ok-text flex w-fit items-center gap-2 text-sm leading-(--ok-field-line,1.25rem) font-medium",
        className,
      )}
      {...props}
    />
  );
}

function FieldDescription({
  className,
  ...props
}: Omit<React.ComponentProps<typeof FieldDescriptionPrimitive>, "className"> & {
  className?: string;
}) {
  return (
    <FieldDescriptionPrimitive
      className={cn(
        "ok-text text-sm leading-normal font-normal text-muted-foreground",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

// A line between fields, with a word in the middle if there is one. It is drawn with the layout,
// not over the background, so it sits on any surface.
function FieldSeparator({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="field-separator"
      data-content={children ? "" : undefined}
      className={cn(
        "ok-text flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border",
        "data-content:after:h-px data-content:after:flex-1 data-content:after:bg-border",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// A check that draws itself when the value passes. The field says when that is: only once
// validation is shown, and never while the page decides with `invalid`. It takes no space until
// then, and under reduced motion it is simply there.
function FieldValidIndicator({ className, ...props }: React.ComponentProps<"span">) {
  const { valid } = React.useContext(FieldContext);
  if (!valid) return null;
  return (
    <span
      data-slot="field-valid-indicator"
      aria-hidden="true"
      className={cn("ok-draw inline-flex shrink-0 items-center text-success", className)}
      {...props}
    >
      <Icon icon={CheckIcon} className="size-4 [--ok-draw-length:22]" />
    </span>
  );
}

// ---------------------------------------------------------------------------------------------
// FieldError

/** What a form library or a schema reports for a field: an object with a message, or the text. */
type FieldIssue = string | { message?: string | undefined } | null | undefined;

function uniqueMessages(issues: readonly FieldIssue[]): string[] {
  const texts = issues.map((issue) => (typeof issue === "string" ? issue : issue?.message));
  return [...new Set(texts.filter((text): text is string => Boolean(text?.trim())))];
}

function Issues({ messages }: { messages: string[] }) {
  if (messages.length === 1) return <>{messages[0]}</>;
  return (
    <ul className="ms-4 flex list-disc flex-col gap-1">
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  );
}

// Motion loads on demand, as in Button: the features arrive after the first paint, and only a
// page that shows an error ever asks for them.
const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

// True once the page is running in the browser, false while the server's markup is hydrated.
const noSubscription = () => () => {};
const yes = () => true;
const no = () => false;

const BLUR = "blur(4px)";
const NO_BLUR = "blur(0px)";

const rowGap = (element: Element | null | undefined) =>
  Number.parseFloat(element?.parentElement ? getComputedStyle(element.parentElement).rowGap : "") ||
  0;

// What a leaving error leaves behind, so its copy can fade out in the same place.
type Leaving = { id: number; className?: string; children: React.ReactNode; gap: number };

type LiveErrorProps = React.ComponentProps<"div"> & {
  reduced: boolean;
  /** False while the page is still hydrating: an error that is there from the start does not animate. */
  animate: boolean;
  onShow: () => void;
  onHide: (leaving: Omit<Leaving, "id">) => void;
};

// The error as it is on the page and in the accessibility tree. It eases in: height, opacity and
// a light blur on one spring, and the space the field keeps around it. Under reduced motion only
// its opacity changes, and the height is there at once.
function LiveError({ reduced, animate, onShow, onHide, ref, ...props }: LiveErrorProps) {
  const node = React.useRef<HTMLDivElement>(null);
  const composed = useComposedRefs(ref, node);
  const latest = React.useRef({ className: props.className, children: props.children, gap: 0 });
  React.useLayoutEffect(() => {
    latest.current = {
      className: props.className,
      children: props.children,
      gap: latest.current.gap,
    };
  });
  React.useLayoutEffect(() => {
    latest.current.gap = rowGap(node.current);
    onShow();
    return () => onHide(latest.current);
    // The callbacks are stable: they only set state of the parent.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const from = reduced ? { opacity: 0 } : { height: 0, opacity: 0, filter: BLUR };
  const to = reduced
    ? { opacity: 1 }
    : { height: "auto", opacity: 1, filter: NO_BLUR, marginTop: 0 };
  const setGap = React.useCallback(
    (element: HTMLDivElement | null) => {
      // The space the field keeps before it is taken back while the error is closed.
      if (element && animate && !reduced) element.style.marginTop = `${-rowGap(element)}px`;
    },
    [animate, reduced],
  );
  const ready = useComposedRefs(composed, setGap);

  return (
    <m.div
      {...(props as unknown as React.ComponentProps<typeof m.div>)}
      ref={ready}
      initial={animate ? from : false}
      animate={to}
      transition={
        reduced
          ? { duration: DURATION.swapIn }
          : { ...SPRING_SWAP, opacity: { duration: DURATION.swapIn } }
      }
    />
  );
}

type FieldErrorProps = Omit<
  React.ComponentProps<typeof FieldErrorPrimitive>,
  "className" | "children" | "match" | "render"
> & {
  className?: string;
  /**
   * When this error shows. A name of native validation (`"valueMissing"`, `"typeMismatch"`...)
   * shows OKUI's own text for that problem. `true` shows it always, `false` never. Without it,
   * any problem of the control shows it, and `errors` shows it while there are any.
   */
  match?: boolean | ValidityKey;
  /** Messages from a form library or a schema: `{ message }` objects (React Hook Form, Standard Schema issues) or text. Repeats are dropped; one shows as text, several as a list. */
  errors?: readonly FieldIssue[];
  /** Your own content, such as the text of a server error. It replaces OKUI's text and `errors`. */
  children?: React.ReactNode;
};

/**
 * The error of a field, linked to its control with `aria-describedby`. It appears after a submit
 * attempt and follows the value as it changes (UI SDK's rule); `invalid` on the Field decides it
 * from your code. It adds no `role="alert"`: UI SDK speaks a new or changed error through its
 * shared announcer.
 */
function FieldError({ className, match, errors, children, ...props }: FieldErrorProps) {
  const messages = useMessages();
  const locale = useLocale();
  const field = React.useContext(FieldContext);
  const reduced = useReducedMotion() ?? false;
  const issues = errors ? uniqueMessages(errors) : undefined;
  const shown = match ?? (issues ? issues.length > 0 : undefined);

  // The first paint is not an appearance: an error that is already there, such as one rendered by
  // the server, does not animate.
  const hydrated = React.useSyncExternalStore(noSubscription, yes, no);

  const [leaving, setLeaving] = React.useState<Leaving | null>(null);
  const serial = React.useRef(0);
  const show = React.useCallback(() => setLeaving(null), []);
  const hide = React.useCallback(
    (left: Omit<Leaving, "id">) => setLeaving({ ...left, id: (serial.current += 1) }),
    [],
  );
  // The copy that fades out is on the page for one render, then taken away, so AnimatePresence
  // plays its exit while the real error is already gone from the accessibility tree.
  React.useLayoutEffect(() => {
    // This effect hands a state change to Motion's presence tracking, which lives outside React.
    // oxlint-disable-next-line react/set-state-in-effect
    if (leaving) setLeaving(null);
  }, [leaving]);

  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">
        <FieldErrorPrimitive
          match={shown}
          className={cn("ok-text overflow-hidden text-sm font-normal text-destructive", className)}
          render={(rendered) => (
            <LiveError
              {...rendered}
              reduced={reduced}
              animate={hydrated}
              onShow={show}
              onHide={hide}
            />
          )}
          {...props}
        >
          {(state) => {
            // Read always: the error follows the control when the problem changes under it.
            const browser = state.message;
            if (children) return children;
            if (issues) return <Issues messages={issues} />;
            return (
              validityText(
                controlIn(field.root.current),
                typeof match === "string" ? match : undefined,
                messages,
                locale,
              ) ?? browser
            );
          }}
        </FieldErrorPrimitive>
        <AnimatePresence initial={false}>
          {leaving ? (
            <m.div
              key={leaving.id}
              data-slot="field-error-leaving"
              aria-hidden="true"
              inert
              className={cn(leaving.className, "pointer-events-none")}
              exit={
                reduced
                  ? { opacity: 0 }
                  : { height: 0, opacity: 0, filter: BLUR, marginTop: -leaving.gap }
              }
              transition={
                reduced
                  ? { duration: DURATION.swapOut }
                  : { ...SPRING_SWAP, opacity: { duration: DURATION.swapOut } }
              }
            >
              {leaving.children}
            </m.div>
          ) : null}
        </AnimatePresence>
      </MotionConfig>
    </LazyMotion>
  );
}

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  FieldValidIndicator,
  fieldVariants,
};
export type { FieldErrorProps, FieldIssue, FieldLabelProps, FieldProps, Orientation };
