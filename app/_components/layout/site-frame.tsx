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
  children,
}: {
  locale: Locale;
  current?: string;
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader locale={locale} current={current} />
      <SearchHost locale={locale} />
      <main id="main" tabIndex={-1} className="site-main">
        {children}
      </main>
      <SiteFooter locale={locale} current={current} />
    </>
  );
}
