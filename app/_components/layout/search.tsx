// SPDX-License-Identifier: Apache-2.0
"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useState, useSyncExternalStore, type ComponentType } from "react";

import { Icon } from "@/components/okui/icon";

import type { Locale } from "../../_lib/locale";
import { CONTROL, CONTROL_ICON } from "../control";

export const OPEN_EVENT = "okui:search";
// Any button can open the palette; the dialog itself lives once per page.
function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
const subscribeNothing = () => () => {};

export function SearchTrigger({
  label,
  compact,
  className,
}: {
  label: string;
  /** Icon only, for narrow screens. */
  compact?: boolean;
  className?: string;
}) {
  // "Ctrl" on the server and before hydration, "⌘" on Apple platforms after it.
  const mod = useSyncExternalStore(
    subscribeNothing,
    () => (isMac() ? "⌘" : "Ctrl"),
    () => "Ctrl",
  );
  if (compact) {
    return (
      <button
        type="button"
        className={`${CONTROL_ICON} ${className ?? ""}`}
        aria-label={label}
        onClick={openSearch}
      >
        <Icon icon={Search01Icon} />
      </button>
    );
  }
  return (
    <button
      type="button"
      className={`${CONTROL} min-w-48 justify-start text-muted-foreground ${className ?? ""}`}
      aria-keyshortcuts="Control+K Meta+K"
      onClick={openSearch}
    >
      <Icon icon={Search01Icon} />
      <span className="flex-1 text-start">{label}</span>
      <kbd dir="ltr" className="kbd" aria-hidden="true">
        {mod} K
      </kbd>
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
  useEffect(() => {
    if (Dialog) return;
    function load() {
      import("./search-dialog").then((module) => setDialog(() => module.SearchDialog));
    }
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        load();
      }
    }
    window.addEventListener(OPEN_EVENT, load);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, load);
      window.removeEventListener("keydown", onKey);
    };
  }, [Dialog]);
  return Dialog ? <Dialog locale={locale} openOnMount /> : null;
}
