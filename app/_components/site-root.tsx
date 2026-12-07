// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

import { MessagesProvider } from "@/hooks/okui/use-messages";

import { DIRECTION, type Locale } from "../_lib/locale";
import { lightScopeCss } from "../_lib/light-scope";
import { siteMessages } from "../_lib/messages";
import { THEME_INIT_SCRIPT } from "../_lib/theme";
import "../globals.css";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

// The root layout of one locale: html, body, header, main and footer.
export function SiteRoot({ locale, children }: { locale: Locale; children: ReactNode }) {
  const m = siteMessages[locale];
  return (
    // suppressHydrationWarning: the init script below sets the theme class before React runs.
    <html lang={locale} dir={DIRECTION[locale]} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: lightScopeCss() }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="ok-focus-ring absolute start-2 top-2 z-50 -translate-y-16 rounded-(--ok-radius-control) bg-background px-3 py-2 text-sm focus:translate-y-0"
        >
          {m.skipToContent}
        </a>
        <MessagesProvider lang={locale}>
          <SiteHeader locale={locale} />
          <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
            {children}
          </main>
          <SiteFooter locale={locale} />
        </MessagesProvider>
      </body>
    </html>
  );
}
