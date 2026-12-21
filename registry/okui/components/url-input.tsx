// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AdornedFieldShell, fieldClass, InputControl } from "@/components/okui/input-control";
import type { ExpandingKind } from "@/components/okui/input-expand";
import { useInputGroup } from "@/components/okui/input-context";
import { useFieldLook } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { ExternalLinkIcon } from "@/lib/okui/icons/external-link";
import { LinkIcon } from "@/lib/okui/icons/link";
import {
  groupedFieldClass,
  hasAffix,
  type InputAdornmentProps,
  type NativeTextFieldProps,
} from "@/lib/okui/input-core";
import {
  completeUrl,
  defaultProtocol,
  OPENABLE_PROTOCOLS,
  protocolOf,
  resolveProtocols,
  urlProblem,
  type ProtocolSet,
} from "@/lib/okui/url";
import { cn } from "@/lib/utils";

/** Props of a dedicated URL field. */
export type UrlInputProps = NativeTextFieldProps &
  Pick<
    InputAdornmentProps,
    "clearable" | "icon" | "loading" | "prefix" | "suffix" | "affixConflict"
  > & {
    protocol?: string | false;
    protocols?: readonly string[] | ProtocolSet;
    normalize?: boolean;
    openable?: boolean;
    openProtocols?: readonly string[];
  };

/**
 * A URL field: it completes, checks and optionally opens a link. The open control is a Button.
 */
export function UrlInput(all: UrlInputProps) {
  const {
    className,
    size = "default",
    variant: ownVariant,
    focusRing: ownRing,
    focusLine = false,
    fullWidth = false,
    clearable = false,
    icon,
    loading,
    prefix,
    suffix,
    affixConflict,
    protocol: givenProtocol,
    protocols: givenProtocols,
    normalize = true,
    openable = false,
    openProtocols = OPENABLE_PROTOCOLS,
    value,
    defaultValue,
    onValueChange,
    onBlur,
    ...props
  } = all;
  const group = useInputGroup();
  const messages = useMessages();
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const lookSize = group?.size ?? size;
  const lookVariant = group?.variant ?? variant;
  const shownIcon = icon === false ? false : (icon ?? <Icon icon={LinkIcon} />);

  const protocols = resolveProtocols(givenProtocols);
  const webOnly = protocols.every((one) => ["https", "http"].includes(one.toLowerCase()));
  const protocol = givenProtocol ?? defaultProtocol(protocols);
  const [invalid, setInvalid] = React.useState(false);
  const [typed, setTyped] = React.useState(String(value ?? defaultValue ?? ""));
  const current = value !== undefined ? String(value) : typed;
  const hasPrefix = hasAffix(prefix);
  const prefixText = typeof prefix === "string" ? prefix : "";
  const whole = (text: string) =>
    hasPrefix ? prefixText + text : completeUrl(text, { protocol, normalize });
  const target = whole(current);
  const kind = protocolOf(target);
  const openHref =
    openable &&
    urlProblem(target, protocols) === null &&
    kind !== null &&
    openProtocols.map((one) => one.toLowerCase()).includes(kind)
      ? target
      : undefined;

  const leave = (input: HTMLInputElement) => {
    const text = input.value;
    const done = hasPrefix ? (normalize ? text.trim() : text) : whole(text);
    if (done !== text) {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      set?.call(input, done);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const problem =
      done.trim() === "" ? null : urlProblem(hasPrefix ? prefixText + done : done, protocols);
    setInvalid(problem !== null);
    input.setCustomValidity(problem === null ? "" : messages.invalidUrl);
  };

  const extraEnd =
    openHref !== undefined ? "calc(var(--ok-input-clear) + var(--ok-input-gap))" : undefined;
  const openButton =
    openHref !== undefined ? (
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={messages.openLink}
        className="size-(--ok-input-clear) rounded-inner text-muted-foreground hover:text-foreground"
        render={<a href={openHref} target="_blank" rel="noopener noreferrer" />}
      >
        <Icon icon={ExternalLinkIcon} className="size-(--ok-input-icon)" />
      </Button>
    ) : null;

  const box = group
    ? groupedFieldClass(lookSize)
    : fieldClass({ size: lookSize, variant: lookVariant, focusRing, focusLine, fullWidth });

  return (
    <AdornedFieldShell
      size={lookSize}
      variant={lookVariant}
      focusRing={focusRing}
      focusLine={focusLine}
      clearable={clearable}
      fullWidth={fullWidth}
      icon={shownIcon}
      loading={loading}
      prefix={prefix}
      suffix={suffix}
      affixConflict={affixConflict}
      className={className}
      type="url"
      extraEnd={extraEnd}
      end={openButton}
      aria-label={typeof props["aria-label"] === "string" ? props["aria-label"] : undefined}
    >
      <InputControl
        data-variant={lookVariant}
        className={cn(box, className)}
        aria-invalid={props["aria-invalid"] ?? (invalid ? true : undefined)}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          onValueChange?.(next);
          setTyped(next);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!event.defaultPrevented) leave(event.currentTarget);
        }}
        {...props}
        {...(hasPrefix || !webOnly
          ? { type: "text", inputMode: "url", alwaysLeft: true }
          : { type: "url" })}
      />
    </AdornedFieldShell>
  );
}

UrlInput.expandKind = "url" satisfies ExpandingKind;
