// SPDX-License-Identifier: Apache-2.0
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { IntentLink as Link } from "../layout/intent-link";

import { Icon } from "@/components/okui/icon";

import { getPageByPath, getPages, type Page } from "../../_lib/content";
import { localePath } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { pageJsonLd } from "../../_lib/jsonld";
import { PLANNED } from "../../_lib/planned";
import { JsonLd } from "../json-ld";
import { BUTTON_OUTLINE, BUTTON_PRIMARY } from "../control";
import { SiteFrame } from "../layout/site-frame";
import { PlannedList } from "../mdx/page-lists";
import { PageContent } from "../mdx/page-content";
import { LazyExample } from "../mdx/lazy-example";
import { LazyMarquee, LazyMarqueeGroup } from "./band-lazy";
import type { WallCell } from "./studio";
import { LazyDock, LazyInstallLine, LazyWall } from "./studio-lazy";
import { HeroGlow } from "./hero-glow";
import { HomeLook } from "./home-look";

// What OKUI is built with. A fact for each, not a claim.
const WORKS_WITH = ["shadcn CLI", "UI SDK", "Tailwind CSS v4", "Hugeicons"];

// The examples on the wall, in order, each with the page it comes from, how many of the twelve
// columns it takes and whether it is two rows tall. They are the files the docs run.
const WALL: [name: string, path: string, span: WallCell["span"], tall?: boolean][] = [
  ["heatmap/overview", "/docs/components/heatmap", 8],
  ["calendar/basic", "/docs/components/calendar", 4, true],
  ["confirm-morph/overview", "/docs/components/confirm-morph", 4],
  ["slider/overview-wave", "/docs/components/slider", 4],
  ["button/stateful-overview", "/docs/components/button/stateful", 3],
  ["rating/overview", "/docs/components/rating", 3],
  ["countdown/overview", "/docs/components/countdown", 3],
  ["avatar/group-expand", "/docs/components/avatar", 3],
  ["color-picker/overview", "/docs/components/color-picker", 4],
  ["signature-pad/overview", "/docs/components/signature-pad", 4],
  ["morph-select/people", "/docs/components/select/morph-select", 4],
];

export function HomePage({ page }: { page: Page }) {
  const { locale } = page;
  const m = siteMessages[locale];
  // One entry for each registry item that has a page: a page below another shares its item.
  const components = getPages(locale).filter(
    (entry) => entry.kind === "component" && !entry.parent,
  );
  const half = Math.ceil(components.length / 2);
  const rows = [components.slice(0, half), components.slice(half)];
  const cells: WallCell[] = WALL.flatMap(([name, path, span, tall]) => {
    const entry = getPageByPath(locale, path);
    return entry
      ? [
          {
            name,
            span,
            tall,
            title: entry.title,
            href: localePath(locale, path),
            example: <LazyExample name={name} locale={locale} />,
          },
        ]
      : [];
  });
  return (
    <HomeLook>
      <SiteFrame locale={locale} current="/">
        <JsonLd data={pageJsonLd(page)} />
        <section className="hero" aria-labelledby="hero-title">
          <HeroGlow />
          <div className="hero-copy">
            <Link
              href={localePath(locale, "/docs/components")}
              className="hero-badge ok-focus-ring"
            >
              <span className="hero-badge-count">{components.length}</span>
              <span>{m.heroBadge}</span>
              <Icon icon={ArrowRight01Icon} size={14} />
            </Link>
            <h1 id="hero-title" className="hero-title ok-text">
              {m.heroTitle} <span className="hero-title-tail">{m.heroTitleTail}</span>
            </h1>
            <p className="hero-lead ok-text">{m.heroLead}</p>
            <div className="hero-actions">
              <Link href={localePath(locale, "/docs/components")} className={BUTTON_PRIMARY}>
                {m.browseComponents}
              </Link>
              <Link href={localePath(locale, "/docs/installation")} className={BUTTON_OUTLINE}>
                {m.readInstallation}
              </Link>
            </div>
          </div>
          <LazyWall locale={locale} cells={cells} />
          <p className="hero-works">
            <span>{m.worksWith}</span>
            <span dir="ltr" className="hero-works-list">
              {WORKS_WITH.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </span>
          </p>
        </section>

        <section className="home-band" aria-label={m.componentsRow}>
          <LazyMarqueeGroup gap="0.625rem">
            {rows.map((row, index) => (
              <LazyMarquee key={index} label={`${m.componentsRow} ${index + 1}`} speed={32} fade>
                {row.map((entry) => (
                  <Link
                    key={entry.path}
                    href={localePath(locale, entry.path)}
                    className="home-chip ok-focus-ring"
                  >
                    {entry.title}
                  </Link>
                ))}
              </LazyMarquee>
            ))}
          </LazyMarqueeGroup>
        </section>

        {PLANNED.length > 0 ? (
          <section className="home-section" aria-labelledby="soon-title">
            <h2 id="soon-title" className="home-heading ok-text">
              {m.comingSoon}
            </h2>
            <p className="home-lead ok-text">{m.comingSoonLead}</p>
            <PlannedList locale={locale} />
          </section>
        ) : null}

        {/* The page's own text closes it: its heading and paragraph, then the command and the
            two ways on. */}
        <section className="home-section home-prose" aria-label={page.title}>
          <div className="prose ok-text">
            <PageContent page={page} />
          </div>
          <LazyInstallLine locale={locale} />
          <div className="hero-actions">
            <Link href={localePath(locale, "/docs/installation")} className={BUTTON_PRIMARY}>
              {m.readInstallation}
            </Link>
            <Link href={localePath(locale, "/docs/components")} className={BUTTON_OUTLINE}>
              {m.browseComponents}
            </Link>
          </div>
        </section>
        <LazyDock locale={locale} />
      </SiteFrame>
    </HomeLook>
  );
}
