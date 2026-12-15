// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
  type TraceCollapsibleProps,
} from "@/components/okui/trace";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { ArrowDownIcon } from "@/lib/okui/icons/arrow-down";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { ListCheckIcon } from "@/lib/okui/icons/list-check";
import { PlayIcon } from "@/lib/okui/icons/play";
import { cn } from "@/lib/utils";

// The steps an agent decides on before it starts, and how far along they are: a line that says
// "Plan, 2 of 4", which opens to the steps, each with its own state. The plan is known up front, so
// a step is waiting, working, done or failed, and the plan opens while work remains and folds when
// it is all done. It is a Trace of Trace lines and does not run anything.

/** `pending` has not started. `running` is being worked on. `done` finished. `error` failed. */
type PlanStatus = "pending" | "running" | "done" | "error";

type PlanStep = {
  /** A stable id, so a step that is sent again while it streams is the same step. */
  id: string;
  title: React.ReactNode;
  /** After the title: a count, a duration, a file. */
  description?: React.ReactNode;
  status: PlanStatus;
  /** More about the step. A step that has it opens, and follows the work while it runs. */
  details?: React.ReactNode;
};

type PlanProps = Omit<React.ComponentProps<"div">, "title" | "children"> &
  Pick<TraceCollapsibleProps, "open" | "defaultOpen" | "onOpenChange"> & {
    steps: readonly PlanStep[];
    /** The title of the plan. Defaults to "Plan" in the page's language. */
    title?: React.ReactNode;
    /** What the plan is for, above the steps. */
    description?: React.ReactNode;
    /** Splits the steps into "To do" and "Completed", with the working step among the first. */
    grouped?: boolean;
    /** Lets a person reorder and remove the steps that have not started. Needs `onStepsChange`. */
    editable?: boolean;
    /** Called with the whole list after a step was moved or removed. Send it back as `steps`. */
    onStepsChange?: (steps: PlanStep[]) => void;
    /** Shows Run on the next step that has not started, while nothing is running. Called with that step. */
    onRun?: (step: PlanStep) => void;
    /** Draws a thin bar under the title that fills as the steps are done. */
    progress?: boolean;
  };

type StepControls = {
  /** Whether the step can be moved up or down: its neighbor has not started either. */
  up: boolean;
  down: boolean;
  editable: boolean;
  /** This is the step that Run starts. */
  next: boolean;
  onMove: (step: PlanStep, by: -1 | 1) => void;
  onRemove: (step: PlanStep) => void;
  onRun?: (step: PlanStep) => void;
};

const LABEL = "ok-text px-2 pt-1 text-xs font-medium text-muted-foreground";

function Step({ step, controls }: { step: PlanStep; controls?: StepControls }) {
  const messages = useMessages();
  const status =
    step.status === "running"
      ? "running"
      : step.status === "error"
        ? "error"
        : step.status === "pending"
          ? "pending"
          : undefined;
  const line = (
    <TraceLine status={status}>
      {step.status === "done" ? <TraceIcon icon={CheckIcon} /> : <TraceIcon />}
      <TraceTitle>
        <span className="sr-only">{messages.plan[step.status]}: </span>
        {step.title}
      </TraceTitle>
      {step.description ? <TraceDescription>{step.description}</TraceDescription> : null}
    </TraceLine>
  );
  const detail = step.details !== undefined && step.details !== null && step.details !== false;
  const name = typeof step.title === "string" ? step.title : "";
  const action = (
    key: string,
    label: string,
    icon: typeof CloseIcon,
    onClick: () => void,
    options: { disabled?: boolean; confirm?: boolean } = {},
  ) => (
    <Button
      key={key}
      type="button"
      variant="ghost"
      size="icon-sm"
      agentConfirm={false}
      data-action={key}
      data-agent-confirm={options.confirm ? messages.confirmByPerson : undefined}
      disabled={options.disabled}
      className="size-7 shrink-0"
      onClick={onClick}
    >
      <Icon icon={icon} aria-hidden className="size-3.5" />
      <span className="sr-only">{name ? `${label}: ${name}` : label}</span>
    </Button>
  );
  const buttons = controls ? (
    <span className="flex shrink-0 items-center">
      {controls.next && controls.onRun
        ? action("run", messages.plan.run, PlayIcon, () => controls.onRun?.(step), {
            confirm: true,
          })
        : null}
      {controls.editable ? (
        <>
          {action("up", messages.plan.moveUp, ArrowUpIcon, () => controls.onMove(step, -1), {
            disabled: !controls.up,
          })}
          {action("down", messages.plan.moveDown, ArrowDownIcon, () => controls.onMove(step, 1), {
            disabled: !controls.down,
          })}
          {action("remove", messages.plan.remove, CloseIcon, () => controls.onRemove(step))}
        </>
      ) : null}
    </span>
  ) : null;
  return (
    <TraceItem
      data-status={step.status}
      data-step={step.id}
      className="flex min-w-0 items-start gap-1"
    >
      <div className="min-w-0 flex-1">
        {detail ? (
          <TraceCollapsible running={step.status === "running"}>
            <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <div dir="auto" className="ok-text text-sm leading-6 text-muted-foreground">
                {step.details}
              </div>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        ) : (
          <span className="inline-flex px-2 py-0.5">{line}</span>
        )}
      </div>
      {buttons}
    </TraceItem>
  );
}

/**
 * A plan: a line with how far along it is, which opens to its steps. Pass the whole list in
 * `steps` and send it again, with the same ids, as the states change; a step with `details` opens
 * to them. The plan is open while work remains, folds when every step is done, and once the reader
 * presses it their choice stays.
 */
function Plan({
  steps,
  title,
  description,
  grouped = false,
  editable = false,
  onStepsChange,
  onRun,
  progress = false,
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...props
}: PlanProps) {
  const messages = useMessages();
  const locale = useLocale();
  const number = new Intl.NumberFormat(`${locale}-u-nu-latn`);
  const done = steps.filter((step) => step.status === "done").length;
  const complete = steps.length > 0 && done === steps.length;
  const working = steps.some((step) => step.status === "running");
  const failed = steps.some((step) => step.status === "error");
  const status = working ? "running" : failed ? "error" : undefined;
  const header = (
    <TraceLine status={status}>
      {working ? <TraceIcon /> : <TraceIcon icon={ListCheckIcon} />}
      <TraceTitle>{title ?? messages.plan.title}</TraceTitle>
      {steps.length > 0 ? (
        <TraceDescription>
          {messages.plan.progress(number.format(done), number.format(steps.length))}
        </TraceDescription>
      ) : null}
    </TraceLine>
  );
  const root = React.useRef<HTMLDivElement>(null);
  const [note, setNote] = React.useState("");
  // After a step moves, its button is put back in the same place, since moving a node drops focus.
  const refocus = React.useRef<{ id: string; action: string } | undefined>(undefined);
  React.useEffect(() => {
    const target = refocus.current;
    if (!target) return;
    refocus.current = undefined;
    const button = root.current?.querySelector<HTMLButtonElement>(
      `[data-step="${CSS.escape(target.id)}"] [data-action="${target.action}"]`,
    );
    if (button && !button.disabled) button.focus();
    else
      root.current
        ?.querySelector<HTMLButtonElement>(
          `[data-step="${CSS.escape(target.id)}"] [data-action]:not(:disabled)`,
        )
        ?.focus();
  });
  const canEdit = editable && onStepsChange !== undefined;
  const move = (step: PlanStep, by: -1 | 1) => {
    const at = steps.findIndex((item) => item.id === step.id);
    const other = steps[at + by];
    if (at < 0 || !other || other.status !== "pending") return;
    const next = [...steps];
    next[at] = other;
    next[at + by] = step;
    refocus.current = { id: step.id, action: by < 0 ? "up" : "down" };
    setNote(messages.plan.moved(number.format(at + by + 1), number.format(steps.length)));
    onStepsChange?.(next);
  };
  const remove = (step: PlanStep) => {
    const at = steps.findIndex((item) => item.id === step.id);
    const around = steps[at + 1]?.status === "pending" ? steps[at + 1] : steps[at - 1];
    if (around?.status === "pending") refocus.current = { id: around.id, action: "remove" };
    setNote(messages.plan.removed);
    onStepsChange?.(steps.filter((item) => item.id !== step.id));
  };
  const nothingRunning = !working;
  const firstPending = steps.find((step) => step.status === "pending");
  const controlsFor = (step: PlanStep): StepControls | undefined => {
    if (step.status !== "pending") return undefined;
    const at = steps.findIndex((item) => item.id === step.id);
    const next = step.id === firstPending?.id && nothingRunning && onRun !== undefined;
    if (!canEdit && !next) return undefined;
    return {
      editable: canEdit,
      next,
      up: steps[at - 1]?.status === "pending",
      down: steps[at + 1]?.status === "pending",
      onMove: move,
      onRemove: remove,
      onRun,
    };
  };
  const list = (items: readonly PlanStep[]) => (
    <Trace>
      {items.map((step) => (
        <Step key={step.id} step={step} controls={controlsFor(step)} />
      ))}
    </Trace>
  );
  const todo = steps.filter((step) => step.status !== "done");
  const finished = steps.filter((step) => step.status === "done");
  return (
    <div
      ref={root}
      data-slot="plan"
      data-complete={complete ? "" : undefined}
      className={cn("min-w-0", className)}
      {...props}
    >
      <span role="status" className="sr-only">
        {note}
      </span>
      {progress && steps.length > 0 ? (
        <div
          aria-hidden
          data-slot="plan-progress"
          className="mx-2 mb-1 h-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none"
            style={{ width: `${Math.round((done / steps.length) * 100)}%` }}
          />
        </div>
      ) : null}
      <Trace>
        <TraceItem>
          {steps.length === 0 && !description ? (
            <span className="inline-flex px-2 py-0.5">{header}</span>
          ) : (
            <TraceCollapsible
              running={!complete}
              open={open}
              defaultOpen={defaultOpen}
              onOpenChange={onOpenChange}
            >
              <TraceCollapsibleTrigger>{header}</TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                <div className="flex flex-col gap-2">
                  {description ? (
                    <div dir="auto" className="ok-text text-sm leading-6 text-muted-foreground">
                      {description}
                    </div>
                  ) : null}
                  {grouped ? (
                    <>
                      {todo.length > 0 ? (
                        <section className="flex flex-col gap-0.5">
                          <p className={LABEL}>{messages.plan.todo}</p>
                          {list(todo)}
                        </section>
                      ) : null}
                      {finished.length > 0 ? (
                        <section className="flex flex-col gap-0.5">
                          <p className={LABEL}>{messages.plan.completed}</p>
                          {list(finished)}
                        </section>
                      ) : null}
                    </>
                  ) : steps.length > 0 ? (
                    list(steps)
                  ) : null}
                </div>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          )}
        </TraceItem>
      </Trace>
    </div>
  );
}

export { Plan };
export type { PlanProps, PlanStatus, PlanStep };
