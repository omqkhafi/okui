// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useKeepFocus } from "@/hooks/okui/use-keep-focus";
import { useMessages } from "@/hooks/okui/use-messages";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseCircleIcon } from "@/lib/okui/icons/close-circle";
import { ShieldLockIcon } from "@/lib/okui/icons/shield-lock";
import { cn } from "@/lib/utils";

// The question a model asks a person before it runs a tool: what it wants to do, and Allow or Deny.
// It is not a step the agent takes, so it sits in the conversation and not in a Trace. Once it is
// answered it becomes one quiet line that keeps the answer, and the tool that follows is a Tool.
// It decides nothing and runs nothing: you hear the answer in a callback and carry it out.
//
// Flat, and by where it sits (layer rules 4 and 5 of docs/design-system.md): on the page or in a reply
// the question is `soft`, one panel of a fill step; inside a card or any surface it is `bare`, with no
// panel, so its buttons and a Code block put in it are not a box in a box in a box. It casts no shadow.

/** `requested` waits for a person. `approved` and `denied` are the answer, kept as a line. */
type ConfirmationState = "requested" | "approved" | "denied";

/** `once` allows this call. `always` also asks that the tool is not asked about again: you keep that. */
type ConfirmationScope = "once" | "always";

/**
 * `soft` draws its own panel, for a question on the page or in a reply. `bare` draws none: the
 * question sits straight on the surface around it, as inside a Card (layer rule 5).
 */
type ConfirmationVariant = "soft" | "bare";

// What the question draws around itself while it asks. `bare` is no box at all.
const PANEL: Record<ConfirmationVariant, string> = {
  soft: "rounded-(--ok-radius-surface) bg-(--ok-fill-1) p-(--ok-space-inset-sm)",
  bare: "",
};

type ConfirmationProps = Omit<React.ComponentProps<"div">, "title" | "children"> & {
  /**
   * `soft` (the default) puts the question in a panel of its own. `bare` leaves the panel out, for a
   * question inside a card or any surface. Give a Code block in `children` the same `variant`.
   */
  variant?: ConfirmationVariant;
  /** The tool's own name, such as `delete_files`. Shown as written, always left to right. */
  name: string;
  /** `requested` (the default) asks. `approved` and `denied` show the answer. */
  state?: ConfirmationState;
  /** Replaces the question, such as "Delete 14 files from the project?". */
  title?: React.ReactNode;
  /** What it will do, in a sentence a person can decide on. */
  description?: React.ReactNode;
  /** What it will use, such as its input as a Code block. Shown under the description while asking. */
  children?: React.ReactNode;
  /** Called with `once` or `always` when a person allows it. */
  onApprove?: (scope: ConfirmationScope) => void;
  /** Called when a person denies it. */
  onDeny?: () => void;
  /** Offers "Always allow" beside "Allow". Off by default: it is yours to remember and honor. */
  always?: boolean;
  /** For a call that cannot be undone: Allow is destructive, so it is marked for agents and looks it. */
  destructive?: boolean;
  /** Says which way it was allowed once it is `approved`, so the line can say "Always allowed". */
  scope?: ConfirmationScope;
  /** Turns the buttons off, such as while your answer is on its way. */
  disabled?: boolean;
};

/**
 * Asks a person to allow a tool call. Pass the tool's `name`, what it will do in `description`, and
 * `onApprove` and `onDeny`. When they answer, set `state` to `approved` or `denied`: it folds into
 * a line, and the call itself is a `Tool`. Allow carries `data-agent-confirm`, so an agent that
 * drives the page does not press it for the person.
 */
function Confirmation({
  name,
  variant = "soft",
  state = "requested",
  title,
  description,
  children,
  onApprove,
  onDeny,
  always = false,
  destructive = false,
  scope,
  disabled,
  className,
  ref,
  ...props
}: ConfirmationProps) {
  const messages = useMessages();
  const copy = messages.confirmation;
  const id = React.useId();
  const asking = state === "requested";
  // Allow and Deny go when it is answered, so the line that keeps the answer takes the focus.
  const root = useComposedRefs(ref, useKeepFocus(asking));
  const phrase =
    state === "approved" ? copy.approved : state === "denied" ? copy.denied : copy.requested;
  const written = title ?? (
    <>
      {phrase}{" "}
      <bdi dir="ltr" className="font-mono text-[0.9em]">
        {name}
      </bdi>
      {asking ? copy.question : null}
    </>
  );

  if (!asking) {
    const ok = state === "approved";
    return (
      <div
        ref={root}
        data-slot="confirmation"
        data-state={state}
        className={cn(
          "ok-text flex min-w-0 items-center gap-2 text-sm leading-6 text-muted-foreground",
          "rounded-(--ok-radius-control) ok-focus-ring",
          className,
        )}
        {...props}
      >
        <Icon
          icon={ok ? CheckIcon : CloseCircleIcon}
          aria-hidden
          className={cn("size-4 shrink-0", !ok && "text-destructive")}
        />
        <span className="min-w-0">{written}</span>
        {title !== undefined ? (
          // A title of your own may not say how it ended, so the answer is said beside it in words.
          <span className="shrink-0 text-xs">· {ok ? copy.answerAllowed : copy.answerDenied}</span>
        ) : null}
        {ok && scope === "always" ? (
          <span className="shrink-0 text-xs">· {copy.alwaysAllowed}</span>
        ) : null}
      </div>
    );
  }

  const approve = destructive ? "destructive" : "default";
  return (
    <div
      ref={root}
      role="group"
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      data-slot="confirmation"
      data-state={state}
      data-variant={variant}
      className={cn("flex min-w-0 flex-col gap-3 text-sm ok-focus-ring", PANEL[variant], className)}
      {...props}
    >
      <div className="flex min-w-0 items-start gap-2">
        <Icon
          icon={ShieldLockIcon}
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p id={`${id}-title`} role="alert" className="ok-text font-medium">
            {written}
          </p>
          {description ? (
            <div id={`${id}-description`} className="ok-text text-muted-foreground">
              {description}
            </div>
          ) : null}
        </div>
      </div>
      {children}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={approve}
          disabled={disabled}
          onClick={() => onApprove?.("once")}
          data-agent-confirm={messages.confirmByPerson}
        >
          {copy.allow}
        </Button>
        {always ? (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            agentConfirm={false}
            disabled={disabled}
            onClick={() => onApprove?.("always")}
            data-agent-confirm={messages.confirmByPerson}
          >
            {copy.alwaysAllow}
          </Button>
        ) : null}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          agentConfirm={false}
          disabled={disabled}
          onClick={() => onDeny?.()}
        >
          {copy.deny}
        </Button>
      </div>
    </div>
  );
}

/** One permission a person allowed for good: the tool's name, and what it may do. */
type ConfirmationGrant = {
  /** A stable id, such as the tool's name. */
  id: string;
  /** The tool's own name, such as `read_file`. Shown as written, always left to right. */
  name: string;
  /** What it may do, in a sentence. */
  description?: React.ReactNode;
};

type ConfirmationGrantsProps = Omit<React.ComponentProps<"section">, "title" | "children"> & {
  /** What was allowed for good. Remove one from the list when it is revoked. */
  grants: readonly ConfirmationGrant[];
  /** Called when a person takes one permission back. */
  onRevoke?: (grant: ConfirmationGrant) => void;
  /** Called when a person takes all of them back. The button shows when there is more than one. */
  onRevokeAll?: (grants: readonly ConfirmationGrant[]) => void;
  /** Replaces the title, "Always allowed". */
  title?: React.ReactNode;
};

/**
 * The permissions a person allowed with "Always allow", where they can take each one back. It keeps
 * nothing: you hold the list, pass it in `grants`, and remove a grant when `onRevoke` is called.
 * Taking a permission back only makes the agent ask again, so it is safe for an agent to press.
 */
function ConfirmationGrants({
  grants,
  onRevoke,
  onRevokeAll,
  title,
  className,
  ref,
  ...props
}: ConfirmationGrantsProps) {
  const messages = useMessages();
  const copy = messages.confirmation;
  const id = React.useId();
  const [note, setNote] = React.useState("");
  // A revoked row takes its button with it: the focus goes to the row now in its place, or the list.
  const at = React.useRef(0);
  const kept = useKeepFocus(grants.length, (section) => {
    const buttons = section.querySelectorAll<HTMLElement>('[data-action="revoke"]');
    return buttons[Math.min(at.current, buttons.length - 1)];
  });
  const root = useComposedRefs(ref, kept);
  return (
    <section
      ref={root}
      aria-labelledby={`${id}-title`}
      data-slot="confirmation-grants"
      className={cn("flex min-w-0 flex-col gap-2 text-sm ok-focus-ring", className)}
      {...props}
    >
      <span role="status" className="sr-only">
        {note}
      </span>
      <div className="flex min-w-0 items-center justify-between gap-2">
        <h3 id={`${id}-title`} className="ok-text font-medium">
          {title ?? copy.grants}
        </h3>
        {onRevokeAll && grants.length > 1 ? (
          <Button
            type="button"
            size="xs"
            variant="ghost"
            agentConfirm={false}
            data-action="revoke-all"
            onClick={() => {
              setNote(copy.revokedAll);
              onRevokeAll(grants);
            }}
          >
            {copy.revokeAll}
          </Button>
        ) : null}
      </div>
      {grants.length === 0 ? (
        <p data-slot="confirmation-grants-empty" className="ok-text text-muted-foreground">
          {copy.noGrants}
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {grants.map((grant, index) => (
            <li
              key={grant.id}
              data-slot="confirmation-grant"
              className="flex min-h-(--ok-row-lg) min-w-0 items-center gap-2 rounded-(--ok-radius-control) bg-(--ok-fill-1) px-(--ok-space-inset-sm) py-1"
            >
              <div className="flex min-w-0 flex-1 flex-col">
                <bdi dir="ltr" className="font-mono text-[0.9em]">
                  {grant.name}
                </bdi>
                {grant.description ? (
                  <span dir="auto" className="ok-text text-muted-foreground">
                    {grant.description}
                  </span>
                ) : null}
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                agentConfirm={false}
                data-action="revoke"
                onClick={() => {
                  at.current = index;
                  setNote(copy.revoked(grant.name));
                  onRevoke?.(grant);
                }}
              >
                {copy.revoke}
                <span className="sr-only">: {grant.name}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export { Confirmation, ConfirmationGrants };
export type {
  ConfirmationVariant,
  ConfirmationGrant,
  ConfirmationGrantsProps,
  ConfirmationProps,
  ConfirmationScope,
  ConfirmationState,
};
