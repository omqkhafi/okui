// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { CopyIcon } from "@/lib/okui/icons/copy";

import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { decodePreset, extractCode } from "../../_lib/preset-code";
import { settingsOfChoice } from "../../_lib/preview-presets";
import { setPreviewSettings, usePreviewSettings } from "../../_lib/preview-settings";

type CopyState = "idle" | "copied" | "failed";

function copyWithSelection(text: string): boolean {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
  }
}

/** Copies `text`, and says for two seconds whether it worked. */
export function useCopy(text: string): [CopyState, () => void] {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = () => {
    const done = (next: CopyState) => {
      setState(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setState("idle"), 2000);
    };
    const legacy = () => done(copyWithSelection(text) ? "copied" : "failed");
    if (!navigator.clipboard) return legacy();
    // Some contexts (an embedded view, a page that is not secure) refuse the clipboard API.
    navigator.clipboard.writeText(text).then(() => done("copied"), legacy);
  };
  return [state, copy];
}

/** The Copy command button of a preset, with its short confirmation. */
export function CopyCommand({
  locale,
  command,
  label,
}: {
  locale: Locale;
  command: string;
  label?: string;
}) {
  const m = siteMessages[locale];
  const [state, copy] = useCopy(command);
  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={copy}>
        <Icon icon={state === "copied" ? CheckIcon : CopyIcon} data-icon="inline-start" />
        {state === "copied" ? m.presetCopied : (label ?? m.presetCopy)}
      </Button>
      <span role="status" className="sr-only">
        {state === "copied" ? m.presetCopied : state === "failed" ? m.presetCopyFailed : ""}
      </span>
      {state === "failed" ? <p className="settings-note">{m.presetCopyFailed}</p> : null}
    </>
  );
}

/** The small copy button in a saved preset's row: it copies that preset's command. */
export function CopyCommandIcon({
  locale,
  name,
  command,
}: {
  locale: Locale;
  name: string;
  command: string;
}) {
  const m = siteMessages[locale];
  const [state, copy] = useCopy(command);
  return (
    <>
      <Tooltip type="label">
        <TooltipTrigger
          render={
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={m.presetCopyOf.replace("{name}", name)}
              onClick={copy}
            />
          }
        >
          <Icon icon={state === "copied" ? CheckIcon : CopyIcon} />
        </TooltipTrigger>
        <TooltipContent>{state === "copied" ? m.presetCopied : m.presetCopy}</TooltipContent>
      </Tooltip>
      <span role="status" className="sr-only">
        {state === "copied" ? m.presetCopied : state === "failed" ? m.presetCopyFailed : ""}
      </span>
    </>
  );
}

/** What Save preset shows: the code and the command that applies the look, ready to copy. */
export function PresetResult({
  locale,
  name,
  code,
  command,
  onClose,
}: {
  locale: Locale;
  name: string;
  code: string;
  command: string;
  onClose: () => void;
}) {
  const m = siteMessages[locale];
  return (
    <section className="preset-result" aria-label={m.presetSaved}>
      <div className="preset-result-head">
        <Icon icon={CheckIcon} className="size-4" />
        <p>
          <strong>{m.presetSaved}</strong> <span>{name}</span>
        </p>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label={m.presetDismiss}
          onClick={onClose}
        >
          <Icon icon={CloseIcon} />
        </Button>
      </div>
      <p className="settings-note">
        {m.presetCode}: <code dir="ltr">{code}</code>
      </p>
      <p className="settings-note">{m.presetRun}</p>
      <pre className="preset-command" dir="ltr" tabIndex={0}>
        <code>{command}</code>
      </pre>
      <div className="preset-result-actions">
        <CopyCommand locale={locale} command={command} />
      </div>
    </section>
  );
}

/** A field to paste a code, a preset URL or the whole command into, and load the look into the sheet. */
export function PresetLoad({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const [value, setValue] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const id = useId();
  // The button wears the field look chosen in the sheet, as the field beside it does.
  const { variant } = usePreviewSettings();
  const buttonVariant =
    variant === "outline" ? "outline" : variant === "soft" ? "secondary" : "ghost";
  return (
    <form
      className="preset-load"
      onSubmit={(event) => {
        event.preventDefault();
        const code = extractCode(value);
        const result = decodePreset(code ?? value);
        if (!result.ok) {
          setMessage({ kind: "error", text: m.presetInvalid.replace("{reason}", result.error) });
          return;
        }
        setPreviewSettings(settingsOfChoice(result.choice));
        setValue("");
        setMessage({ kind: "ok", text: m.presetLoaded });
      }}
    >
      <Input
        id={id}
        fullWidth
        dir="ltr"
        aria-label={m.presetLoadLabel}
        aria-invalid={message?.kind === "error" || undefined}
        placeholder={m.presetLoadPlaceholder}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setMessage(null);
        }}
      />
      <Button type="submit" variant={buttonVariant} disabled={!value.trim()}>
        {m.presetLoad}
      </Button>
      <span role="status" className="sr-only">
        {message?.text}
      </span>
      {message ? (
        <p
          id={`${id}-message`}
          aria-hidden="true"
          className="settings-note preset-load-message"
          data-kind={message.kind}
        >
          {message.text}
        </p>
      ) : null}
    </form>
  );
}
