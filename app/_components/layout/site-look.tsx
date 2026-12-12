// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";

import { FieldLookProvider } from "@/hooks/okui/use-field-look";

import { depthAttr, usePreviewSettings } from "../../_lib/preview-settings";

// The site's own controls (the settings sheet, the header, the page actions, the search) are
// OKUI components like the examples are, so they wear the look chosen in the preview settings: the
// field variant and the focus ring reach every field and button below, through the same provider
// the examples use. A control that must stay as it is (the sidebar filter is always bare) names its
// own variant, which wins over this one.
export function SiteLook({ children }: { children: ReactNode }) {
  const settings = usePreviewSettings();
  // False while React hydrates the server's markup, true in the render that follows, which is the
  // first to carry the stored settings. The effect then lets the examples show (see `data-pv-ready`
  // in globals.css): until then they would draw the default look the static HTML has.
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.dataset.pvReady = "";
    // The examples were marked busy by the body script (preview-init.ts) while they waited.
    for (const el of document.querySelectorAll("[data-pv][aria-busy]"))
      el.removeAttribute("aria-busy");
  }, [hydrated]);
  return (
    <FieldLookProvider
      variant={settings.variant}
      focusRing={settings.ring}
      depth={settings.depth ?? undefined}
    >
      {/* The site's own bordered controls (CONTROL in control.ts) read their edge and fill from the
          variant set here, the way the fields do. */}
      <div
        style={{ display: "contents" }}
        data-pv="variant"
        data-look-variant={settings.variant}
        data-look-depth={depthAttr(settings.variant, settings.depth)}
        suppressHydrationWarning
      >
        {children}
      </div>
    </FieldLookProvider>
  );
}
