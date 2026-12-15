// SPDX-License-Identifier: Apache-2.0
"use client";

import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import { useCallback, useEffect, useState, type ComponentType } from "react";

import { Icon } from "@/components/okui/icon";
import { Kbd } from "@/components/okui/kbd";
import { SearchIcon } from "@/lib/okui/icons/search";

import type { Locale } from "../../_lib/locale";
import { CONTROL, CONTROL_ICON, HEADER_ICON, HEADER_SEARCH } from "../control";

export const OPEN_EVENT = "okui:search";
// Any button can open the palette; the dialog itself lives once per page.
export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

// The keys that open the palette from anywhere on the page: Command+K or Control+K, which the
// palette also closes with, and a slash, which only opens it and which a text field keeps for typing.
export const SEARCH_SHORTCUT = "mod+k";
export const SEARCH_KEYS = { mod: SEARCH_SHORTCUT, slash: "/" } as const;

export function SearchTrigger({
  label,
  compact,
  look = "control",
  className,
}: {
  label: string;
  /** "header" is the look inside the header island. */
  look?: "control" | "header";
  /** Icon only, for narrow screens. */
  compact?: boolean;
  className?: string;
}) {
  // The caps read "Ctrl K" on the server and before hydration, "⌘ K" on Apple platforms after it.
  const hint = useShortcutHint(SEARCH_SHORTCUT);
  if (compact) {
    return (
      <button
        type="button"
        className={`${look === "header" ? HEADER_ICON : CONTROL_ICON} ${className ?? ""}`}
        aria-label={label}
        onClick={openSearch}
      >
        <Icon icon={SearchIcon} />
      </button>
    );
  }
  return (
    <button
      type="button"
      className={`${look === "header" ? `${HEADER_SEARCH} min-w-56` : `${CONTROL} min-w-48 justify-start text-muted-foreground`} ${className ?? ""}`}
      aria-keyshortcuts={hint.ariaKeyshortcuts}
      onClick={openSearch}
    >
      <Icon icon={SearchIcon} />
      <span className="flex-1 text-start">{label}</span>
      <Kbd keys={SEARCH_SHORTCUT} size="sm" variant="soft" decorative />
    </button>
  );
}

// The palette is code and a search index, so neither is loaded until the reader asks for it: the
// first Ctrl+K or click on a search button loads the dialog, which then opens itself.
export function SearchHost({ locale }: { locale: Locale }) {
  const [Dialog, setDialog] = useState<ComponentType<{
    locale: Locale;
    openOnMount: boolean;
  }> | null>(null);
  const load = useCallback(() => {
    import("./search-dialog").then((module) => setDialog(() => module.SearchDialog));
  }, []);
  useEffect(() => {
    if (Dialog) return;
    window.addEventListener(OPEN_EVENT, load);
    return () => window.removeEventListener(OPEN_EVENT, load);
  }, [Dialog, load]);
  // Once the dialog is loaded it registers the keys itself, so this stops.
  useShortcut(Dialog ? null : SEARCH_KEYS.mod, load);
  useShortcut(Dialog ? null : SEARCH_KEYS.slash, load);
  return Dialog ? <Dialog locale={locale} openOnMount /> : null;
}
