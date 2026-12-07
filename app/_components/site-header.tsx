// SPDX-License-Identifier: Apache-2.0
"use client";

import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

import { Icon } from "@/components/okui/icon";

import { localePath, otherLocale, switchLocalePath, type Locale } from "../_lib/locale";
import { siteMessages } from "../_lib/messages";
import { CONTROL } from "./control";
import { ThemeToggle } from "./theme-toggle";

const NAV = ["installation", "components", "themes"] as const;

export function SiteHeader({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const other = otherLocale(locale);

  // Escape closes the mobile menu and hands focus back to its button.
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && open) {
      setOpen(false);
      menuButton.current?.focus();
    }
  }
  // Following a link inside the menu closes it.
  function onNavClick(event: MouseEvent) {
    if ((event.target as Element).closest("a")) setOpen(false);
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-border bg-background"
      onKeyDown={onKeyDown}
    >
      <div className="relative mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
        <Link href={localePath(locale, "/")} className="ok-focus-ring me-2 font-semibold">
          {m.siteName}
        </Link>

        <nav
          id="site-nav"
          aria-label={m.mainNav}
          onClick={onNavClick}
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 border-b border-border bg-background p-3 md:static md:flex md:flex-row md:border-0 md:p-0`}
        >
          {NAV.map((name) => {
            const href = localePath(locale, `/${name}`);
            const within = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={name}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={`ok-focus-ring rounded-(--ok-radius-control) px-3 py-2 text-sm ${
                  within ? "bg-accent font-medium" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m.nav[name]}
              </Link>
            );
          })}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <Link
            href={switchLocalePath(pathname, other)}
            hrefLang={other}
            lang={other}
            title={m.switchLanguage}
            className={CONTROL}
          >
            {m.languageName}
          </Link>
          <ThemeToggle label={m.darkTheme} />
          <button
            ref={menuButton}
            type="button"
            className={`${CONTROL} size-9 px-0 md:hidden`}
            aria-label={m.menu}
            aria-expanded={open}
            aria-controls="site-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon icon={open ? Cancel01Icon : Menu01Icon} />
          </button>
        </div>
      </div>
    </header>
  );
}
