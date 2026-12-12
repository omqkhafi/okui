// SPDX-License-Identifier: Apache-2.0
import { GithubMark } from "../brand-marks";
import { IntentLink as Link } from "./intent-link";

import { Icon } from "@/components/okui/icon";

import { getPageByPath } from "../../_lib/content";
import { localePath, otherLocale, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { REPO_URL } from "../../_lib/site";
import { Logo } from "../logo";

const DOCS = [
  "/docs/installation",
  "/docs/components",
  "/docs/themes",
  "/docs/foundation",
  "/create",
  "/colors",
  "/icons",
];

// The footer says what OKUI is in one sentence, lists where to go in two short columns, and closes
// the page with the wordmark at the full width.
export function SiteFooter({ locale, current }: { locale: Locale; current?: string }) {
  const m = siteMessages[locale];
  const other = otherLocale(locale);
  const link = "site-footer-link ok-focus-ring";
  return (
    <footer className="site-footer">
      <div className="site-footer-bar">
        <div className="site-footer-brand">
          <Link
            href={localePath(locale, "/")}
            aria-label={m.siteName}
            className="site-footer-logo ok-focus-ring"
          >
            <Logo />
          </Link>
          <p className="ok-text">{m.footerLead}</p>
        </div>
        <nav aria-label={m.footerNav} className="site-footer-nav">
          <div>
            <p id="footer-docs" className="site-footer-title">
              {m.docsNav}
            </p>
            <ul aria-labelledby="footer-docs" className="site-footer-links">
              {DOCS.map((path) => {
                const page = getPageByPath(locale, path);
                return page ? (
                  <li key={path}>
                    <Link className={link} href={localePath(locale, path)}>
                      {page.title}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </div>
          <div>
            <p id="footer-project" className="site-footer-title">
              {m.footerProject}
            </p>
            <ul aria-labelledby="footer-project" className="site-footer-links">
              <li>
                <a className={link} href={REPO_URL}>
                  <Icon size={16}>
                    <GithubMark />
                  </Icon>
                  {m.repository}
                </a>
              </li>
              <li>
                <a className={link} href={`${REPO_URL}/blob/main/LICENSE`}>
                  {m.licence}
                </a>
              </li>
              <li>
                <Link
                  className={link}
                  href={localePath(other, current ?? "/")}
                  hrefLang={other}
                  lang={other}
                >
                  {m.languageName}
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>
      <Logo className="site-footer-mark" />
    </footer>
  );
}
