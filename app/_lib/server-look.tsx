// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import { FieldLookProvider } from "@/hooks/okui/use-field-look";

import type { LookCode } from "./look-cookie";
import { usePreviewSettings } from "./preview-settings";
import { ServerLookContext } from "./server-look-context";

// Below this, the settings a component reads while React hydrates are the ones the server drew
// with (the stored variant, focus ring and depth), so the first client render matches the HTML. After
// hydration the stored settings take over, and the provider follows them from then on.
export function ServerLook({ look, children }: { look: LookCode; children: ReactNode }) {
  return (
    <ServerLookContext value={look}>
      <FieldLookFromSettings>{children}</FieldLookFromSettings>
    </ServerLookContext>
  );
}

export function FieldLookFromSettings({ children }: { children: ReactNode }) {
  const settings = usePreviewSettings();
  return (
    <FieldLookProvider
      variant={settings.variant}
      focusRing={settings.ring}
      depth={settings.depth ?? undefined}
    >
      {children}
    </FieldLookProvider>
  );
}
