// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

import { MessagesProvider } from "@/hooks/okui/use-messages";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { lightScopeCss } from "../../_lib/light-scope";
import { THEME_INIT_SCRIPT } from "../../_lib/theme";
import "../../globals.css";
import { Ready } from "./ready";

// The root layout of one locale: html and body. Header, main and footer are drawn by each page.
export function SiteRoot({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    // suppressHydrationWarning: the init script below sets the theme class before React runs.
    <html lang={locale} dir={DIRECTION[locale]} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: lightScopeCss() }} />
      </head>
      <body>
        <MessagesProvider lang={locale}>{children}</MessagesProvider>
        <Ready />
      </body>
    </html>
  );
}
