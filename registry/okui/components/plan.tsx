// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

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
import { CheckIcon } from "@/lib/okui/icons/check";
import { ListCheckIcon } from "@/lib/okui/icons/list-check";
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
  };

const LABEL = "ok-text px-2 pt-1 text-xs font-medium text-muted-foreground";

function Step({ step }: { step: PlanStep }) {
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
  return (
    <TraceItem data-status={step.status}>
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
  const list = (items: readonly PlanStep[]) => (
    <Trace>
      {items.map((step) => (
        <Step key={step.id} step={step} />
      ))}
    </Trace>
  );
  const todo = steps.filter((step) => step.status !== "done");
  const finished = steps.filter((step) => step.status === "done");
  return (
    <div
      data-slot="plan"
      data-complete={complete ? "" : undefined}
      className={cn("min-w-0", className)}
      {...props}
    >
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
