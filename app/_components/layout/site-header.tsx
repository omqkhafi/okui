// SPDX-License-Identifier: Apache-2.0
import { GithubIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";

import { Icon } from "@/components/okui/icon";

import { localePath, otherLocale, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { REPO_URL } from "../../_lib/site";
import { CONTROL, CONTROL_ICON } from "../control";
import { Logo } from "../logo";
import { MobileNav } from "./mobile-nav";
import { PreviewSettingsMenu } from "./preview-settings";
import { SearchTrigger } from "./search";
import { SidebarNav } from "./sidebar";
import { SoundToggle } from "./sound-toggle";
import { ThemeToggle } from "./theme-toggle";

const NAV = ["installation", "components", "themes"] as const;

/** `current` is the locale-free path of the page, so the header knows where the reader is. */
export function SiteHeader({ locale, current }: { locale: Locale; current?: string }) {
  const m = siteMessages[locale];
  const other = otherLocale(locale);
  return (
    <header className="site-header">
      <a href="#main" className="skip-link ok-focus-ring">
        {m.skipToContent}
      </a>
      <div className="site-header-bar">
        <MobileNav label={m.menu} closeLabel={m.closeMenu}>
          <SidebarNav locale={locale} current={current} label={m.docsNav} />
        </MobileNav>
        <Link
          href={localePath(locale, "/")}
          aria-label={m.siteName}
          className="site-logo ok-focus-ring"
        >
          <Logo className="site-logo-mark" />
        </Link>
        <nav aria-label={m.mainNav} className="site-nav">
          {NAV.map((name) => {
            const path = `/${name}`;
            const within = current === path || current?.startsWith(`${path}/`);
            return (
              <Link
                key={name}
                href={localePath(locale, path)}
                aria-current={current === path ? "page" : undefined}
                data-active={within ? "" : undefined}
                className="site-nav-link ok-focus-ring"
              >
                {m.nav[name]}
              </Link>
            );
          })}
        </nav>
        <div className="site-actions">
          <SearchTrigger label={m.search} className="max-md:hidden" />
          <SearchTrigger label={m.search} compact className="md:hidden" />
          <Link
            href={localePath(other, current ?? "/")}
            hrefLang={other}
            lang={other}
            title={m.switchLanguage}
            className={CONTROL}
          >
            {m.languageName}
          </Link>
          <ThemeToggle label={m.darkTheme} />
          <SoundToggle locale={locale} />
          <a href={REPO_URL} className={`${CONTROL_ICON} max-sm:hidden`} aria-label={m.repository}>
            <Icon icon={GithubIcon} />
          </a>
          <PreviewSettingsMenu locale={locale} />
        </div>
      </div>
    </header>
  );
}
