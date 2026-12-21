// SPDX-License-Identifier: Apache-2.0
import { preload } from "react-dom";
import type { ReactNode } from "react";

import { MessagesProvider } from "@/hooks/okui/use-messages";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { lightScopeCss } from "../../_lib/light-scope";
import { PREVIEW_BODY_SCRIPT, PREVIEW_HEAD_SCRIPT } from "../../_lib/preview-init";
import { THEME_INIT_SCRIPT } from "../../_lib/theme";
import "../../globals.css";
import { FaviconCycle } from "../favicon-cycle";
import { Ready } from "./ready";
import { SiteLook } from "./site-look";
import { SiteSoundProvider } from "./site-sound";

// The root layout of one locale: html and body. Header, main and footer are drawn by each page.
export function SiteRoot({ locale, children }: { locale: Locale; children: ReactNode }) {
  // The two files of Estedad that every page draws, fetched with the page so the words do not
  // change width when the font arrives. The Latin extensions load only when a page needs them.
  for (const script of ["arabic", "latin"]) {
    preload(`/fonts/estedad-${script}.woff2`, {
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    });
  }
  return (
    // suppressHydrationWarning: the init script below sets the theme class before React runs.
    <html lang={locale} dir={DIRECTION[locale]} suppressHydrationWarning>
      <head>
        {/* The style comes first on purpose: the head script appends the cached theme sheet, which must
            land after every node React renders into <head>, or hydration pairs the wrong ones. */}
        <style dangerouslySetInnerHTML={{ __html: lightScopeCss() }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: PREVIEW_HEAD_SCRIPT }} />
      </head>
      <body>
        <MessagesProvider lang={locale}>
          <SiteSoundProvider>
            <SiteLook>{children}</SiteLook>
          </SiteSoundProvider>
        </MessagesProvider>
        <script dangerouslySetInnerHTML={{ __html: PREVIEW_BODY_SCRIPT }} />
        <FaviconCycle />
        <Ready />
      </body>
    </html>
  );
}
