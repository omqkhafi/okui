// SPDX-License-Identifier: Apache-2.0
import { GithubIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";

import { Icon } from "@/components/okui/icon";

import { localePath, otherLocale, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { REPO_URL } from "../../_lib/site";

export function SiteFooter({ locale, current }: { locale: Locale; current?: string }) {
  const m = siteMessages[locale];
  const other = otherLocale(locale);
  return (
    <footer className="site-footer">
      <div className="site-footer-bar">
        <p className="site-footer-brand">
          <strong>{m.siteName}</strong>
          <a className="link-quiet ok-focus-ring" href={`${REPO_URL}/blob/main/LICENSE`}>
            {m.licence}
          </a>
        </p>
        <nav aria-label={m.footerNav}>
          <ul className="site-footer-links">
            <li>
              <Link className="link-quiet ok-focus-ring" href={localePath(locale, "/installation")}>
                {m.nav.installation}
              </Link>
            </li>
            <li>
              <Link className="link-quiet ok-focus-ring" href={localePath(locale, "/themes")}>
                {m.nav.themes}
              </Link>
            </li>
            <li>
              <Link
                className="link-quiet ok-focus-ring"
                href={localePath(other, current ?? "/")}
                hrefLang={other}
                lang={other}
              >
                {m.languageName}
              </Link>
            </li>
            <li>
              <a
                className="link-quiet ok-focus-ring inline-flex items-center gap-2"
                href={REPO_URL}
              >
                <Icon icon={GithubIcon} size={16} />
                {m.repository}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
