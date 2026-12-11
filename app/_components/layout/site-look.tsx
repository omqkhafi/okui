// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import { FieldLookProvider } from "@/hooks/okui/use-field-look";

import { usePreviewSettings } from "../../_lib/preview-settings";

// The site's own controls (the settings sheet, the header, the page actions, the search) are
// OKUI components like the examples are, so they wear the look chosen in the preview settings: the
// field variant and the focus ring reach every field and button below, through the same provider
// the examples use. A control that must stay as it is (the sidebar filter is always bare) names its
// own variant, which wins over this one.
export function SiteLook({ children }: { children: ReactNode }) {
  const settings = usePreviewSettings();
  return (
    <FieldLookProvider variant={settings.variant} focusRing={settings.ring}>
      {/* The site's own bordered controls (CONTROL in control.ts) read their edge and fill from the
          variant set here, the way the fields do. */}
      <div
        style={{ display: "contents" }}
        data-look-variant={settings.variant}
        suppressHydrationWarning
      >
        {children}
      </div>
    </FieldLookProvider>
  );
}
