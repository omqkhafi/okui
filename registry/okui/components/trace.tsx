// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  type CollapsibleProps,
  type CollapsiblePanelProps,
  type CollapsibleTriggerProps,
} from "@/components/okui/collapsible";
import { Icon, type OkuiIconProps } from "@/components/okui/icon";
import { Loader } from "@/components/okui/loader";
import { useMessages } from "@/hooks/okui/use-messages";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { ArrowUpRightIcon } from "@/lib/okui/icons/arrow-up-right";
import { CircleDashedIcon } from "@/lib/okui/icons/circle-dashed";
import { cn } from "@/lib/utils";

// A list of lines, one for each step an agent takes: an icon, a title, a line of detail. Every line
// has the same shape, so a thought, a tool call, a source, a plan and a command read alike. A line
// can open to show more, lead to a page or open a dialog; the lines inside one are a Trace of their
// own. Nothing here knows what a step is: the title says it, in a sentence.
//
// Every line is one step of the row ladder (`--ok-row-sm`, 28px), its text in the middle, whether it
// opens, leads somewhere or only reads. Flat: no fill, no box and no shadow of its own, so a Trace
// sits in a reply, a card or a popup without adding a layer. What it opens to may hold a Code block,
// which is a fill step of its own (layer rule 4).
//
// Its own token, declared once here and listed in the API table of the docs page:
//   --ok-trace-indent   how far the detail of a line sits in from the line's icon: the icon and its gap
const INDENT = "[--ok-trace-indent:calc(var(--ok-space-inset-md)+var(--ok-space-inset-xs))]";

/** What the work of a line is doing. No status is work that is done. */
type TraceStatus = "running" | "error" | "pending";

const TraceStatusContext = React.createContext<TraceStatus | undefined>(undefined);

// The row: a title that never wraps, a description that never shrinks.
const LINE =
  "ok-text group/trace-line flex min-w-0 items-center gap-2 text-sm leading-6 text-muted-foreground";

// A row that does something (opens, links, or opens a dialog) answers the pointer with the quiet
// wash, and the keyboard with the focus mark of every control. It hugs its content, so the chevron
// stays next to the text instead of at the far edge of the page.
const ACTION =
  "min-h-(--ok-row-sm) w-auto max-w-full min-w-0 justify-start rounded-(--ok-radius-control) px-(--ok-space-inset-xs) py-0 font-normal text-muted-foreground hover:bg-(--ok-hover-quiet) hover:text-foreground";

type TraceProps = React.ComponentProps<"ul">;

/**
 * A list of lines. Put one `TraceItem` in it for each step; a step that has detail holds a
 * `TraceCollapsible`, and the detail can be a `Trace` of its own.
 */
function Trace({ className, ...props }: TraceProps) {
  return (
    <ul
      data-slot="trace"
      className={cn("ok-text m-0 flex list-none flex-col gap-0.5 p-0 text-sm", className)}
      {...props}
    />
  );
}

/** One step of a Trace: a line, or a collapsible that holds a line. */
function TraceItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="trace-item" className={cn("min-w-0", className)} {...props} />;
}

/**
 * A line with nothing to open: put a `TraceLine` in it. It is the same row as the trigger of a
 * collapsible line (28px, the same inset), so a plain line and one that opens line up.
 */
function TraceStatic({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-static"
      className={cn(
        "inline-flex min-h-(--ok-row-sm) max-w-full min-w-0 items-center px-(--ok-space-inset-xs)",
        className,
      )}
      {...props}
    />
  );
}

type TraceLineProps = React.ComponentProps<"span"> & {
  /**
   * `running` is work in progress: the title shimmers and the icon spins. `error` is work that
   * failed. `pending` is work that has not started. None is work that is done. Color and motion
   * are not the message: say it in the title too ("Running", "Failed to run").
   */
  status?: TraceStatus;
};

/**
 * One line: an icon and a title, and a description after them. It is a plain span, so it is read as
 * text and is not a tab stop. To make it do something, put it inside a `TraceCollapsibleTrigger`, a
 * `TraceLink` or a `TraceButton`.
 */
function TraceLine({ status, className, children, ...props }: TraceLineProps) {
  return (
    <TraceStatusContext.Provider value={status}>
      <span data-slot="trace-line" data-status={status} className={cn(LINE, className)} {...props}>
        {children}
      </span>
    </TraceStatusContext.Provider>
  );
}

type TraceIconProps = Omit<OkuiIconProps, "icon"> & {
  /** An OKUI icon that names the action. Without one the icon follows the status of the line. */
  icon?: OkuiIconProps["icon"];
};

/**
 * The icon of a line, hidden from assistive technology: the title is the name. Before the title it
 * names the action (a file, a search, a command); give it an `icon`. Without one it shows the status
 * of its line: a spinner while it runs, a mark when it fails, a dashed circle before it starts, and
 * a small dot once it is done.
 */
function TraceIcon({ icon, className, ...props }: TraceIconProps) {
  const status = React.useContext(TraceStatusContext);
  const tone = status === "error" ? "text-destructive" : "text-muted-foreground";
  if (icon) {
    return (
      <Icon
        icon={icon}
        aria-hidden
        data-slot="trace-icon"
        className={cn("size-4 shrink-0", tone, className)}
        {...props}
      />
    );
  }
  if (status === "running") {
    return (
      <span
        aria-hidden
        data-slot="trace-icon"
        className={cn("flex size-4 shrink-0 items-center justify-center", className)}
      >
        <Loader aria-hidden size="sm" />
      </span>
    );
  }
  if (status === "error") {
    return (
      <Icon
        icon={AlertCircleIcon}
        aria-hidden
        data-slot="trace-icon"
        className={cn("size-4 shrink-0 text-destructive", className)}
        {...props}
      />
    );
  }
  if (status === "pending") {
    return (
      <Icon
        icon={CircleDashedIcon}
        aria-hidden
        data-slot="trace-icon"
        className={cn("size-4 shrink-0 text-muted-foreground", className)}
        {...props}
      />
    );
  }
  return (
    <span
      aria-hidden
      data-slot="trace-icon"
      className={cn("flex size-4 shrink-0 items-center justify-center", className)}
    >
      <span className="size-1.5 rounded-full bg-(--ok-fill-strong)" />
    </span>
  );
}

/**
 * One sentence on one line. It is the accessible name of the line and it is cut with an ellipsis
 * when it does not fit. While the line runs it shimmers, and the shimmer stops under reduced
 * motion.
 */
function TraceTitle({ className, ...props }: React.ComponentProps<"span">) {
  const status = React.useContext(TraceStatusContext);
  return (
    <span
      data-slot="trace-title"
      className={cn(
        "min-w-0 truncate",
        status === "running" && "ok-text-shimmer",
        status === "error" && "text-destructive",
        className,
      )}
      {...props}
    />
  );
}

/** Secondary text after the title: a count, a duration, a diff stat. It is never cut. */
function TraceDescription({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-description"
      className={cn("shrink-0 text-xs text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

type TraceCollapsibleProps = Omit<CollapsibleProps, "variant" | "size"> & {
  /**
   * Work in progress. The row opens while it is `true` and closes when it turns `false`, so the
   * reader sees a thought or an output as it arrives and finds it folded when it is done. Once the
   * reader presses the row, their choice stays. `open` and a controller take over from it.
   */
  running?: boolean;
};

/**
 * A line that opens to show more. Put a `TraceLine` in a `TraceCollapsibleTrigger` and the detail,
 * often a `Trace` of its own, in a `TraceCollapsibleContent`. It is a Collapsible, with the same
 * open state: `defaultOpen`, or `open` with `onOpenChange`.
 */
function TraceCollapsible({
  running,
  className,
  motion = "ease",
  open,
  defaultOpen = false,
  onOpenChange,
  controller,
  ...props
}: TraceCollapsibleProps) {
  // What the reader chose, if they chose. Until then the row follows the work.
  const [choice, setChoice] = React.useState<boolean | undefined>(undefined);
  const driven = open !== undefined || controller !== undefined;
  const followed = choice ?? (running === true || defaultOpen);

  const handleOpenChange: NonNullable<CollapsibleProps["onOpenChange"]> = (next, details) => {
    onOpenChange?.(next, details);
    if (!driven && !details.canceled) setChoice(next);
  };

  return (
    <Collapsible
      data-slot="trace-collapsible"
      variant="default"
      size="default"
      motion={motion}
      className={cn("[--ok-collapsible-x:var(--ok-space-inset-xs)]", INDENT, className)}
      controller={controller}
      onOpenChange={handleOpenChange}
      {...(driven ? { open } : { open: followed })}
      {...props}
    />
  );
}

/**
 * The button of a collapsible line. It holds a `TraceLine` and adds a chevron after it. It is the
 * name and the state of the row for a screen reader: `aria-expanded` says whether the detail shows.
 */
function TraceCollapsibleTrigger({ className, ...props }: CollapsibleTriggerProps) {
  return (
    <CollapsibleTrigger
      data-slot="trace-collapsible-trigger"
      className={cn(ACTION, "gap-2", className)}
      {...props}
    />
  );
}

/**
 * The detail of a collapsible line, indented under its title. `keepMounted` keeps it in the page
 * while the row is closed, so lines inside it keep their open state.
 */
function TraceCollapsibleContent({ className, ...props }: CollapsiblePanelProps) {
  return (
    <CollapsiblePanel
      data-slot="trace-collapsible-content"
      className={cn(
        "ps-[calc(var(--ok-collapsible-x)+var(--ok-trace-indent))] pe-(--ok-collapsible-x) py-1",
        className,
      )}
      {...props}
    />
  );
}

type TraceActionProps = Omit<ButtonProps, "variant" | "size" | "render">;

type TraceLinkProps = Omit<React.ComponentProps<"a">, "className" | "children"> &
  TraceActionProps & {
    /** The link leaves the page: it opens in a new tab, shows an arrow, and says so to a screen reader. */
    external?: boolean;
  };

/**
 * A line that leads to a page. Put a `TraceLine` in it. An `external` link opens in a new tab with
 * an arrow after the title and "(opens in a new tab)" for a screen reader.
 */
function TraceLink({ external, className, children, href, ...props }: TraceLinkProps) {
  const messages = useMessages();
  return (
    <Button
      variant="ghost"
      size="xs"
      agentConfirm={false}
      data-slot="trace-link"
      className={cn(ACTION, "h-auto", className)}
      render={
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        />
      }
      {...(props as TraceActionProps)}
    >
      {children}
      {external ? (
        <>
          <Icon icon={ArrowUpRightIcon} aria-hidden className="size-3.5 shrink-0" />
          <span className="sr-only">{messages.trace.opensInNewTab}</span>
        </>
      ) : null}
    </Button>
  );
}

/**
 * A line that does something when it is pressed, such as open a dialog or a sheet: give it as the
 * `render` of the trigger. The dialog keeps its own open state, its Escape, and the focus.
 */
function TraceButton({ className, ...props }: TraceActionProps) {
  return (
    <Button
      variant="ghost"
      size="xs"
      agentConfirm={false}
      data-slot="trace-button"
      className={cn(ACTION, "h-auto", className)}
      {...props}
    />
  );
}

export {
  Trace,
  TraceButton,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceLink,
  TraceStatic,
  TraceTitle,
};
export type {
  TraceActionProps,
  TraceCollapsibleProps,
  TraceIconProps,
  TraceLineProps,
  TraceLinkProps,
  TraceProps,
  TraceStatus,
};
