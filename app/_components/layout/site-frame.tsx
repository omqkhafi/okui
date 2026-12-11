// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

import type { Locale } from "../../_lib/locale";
import { SearchHost } from "./search";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

// The frame of every page: header, the main landmark and footer. Each page draws it with its own
// `current` path, so the highlighted links are right in the first byte of HTML.
export function SiteFrame({
  locale,
  current,
  nav,
  footer = true,
  children,
}: {
  locale: Locale;
  current?: string;
  /** The navigation element the page also draws itself, so the drawer shares it (see SiteHeader). */
  nav?: ReactNode;
  /** A tool page that fills the window, such as Create, has no footer. */
  footer?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader locale={locale} current={current} nav={nav} />
      <SearchHost locale={locale} />
      <main id="main" tabIndex={-1} className="site-main">
        {children}
      </main>
      {footer ? <SiteFooter locale={locale} current={current} /> : null}
    </>
  );
}
