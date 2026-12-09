// SPDX-License-Identifier: Apache-2.0
import Link from "next/link";

import type { Page } from "../../_lib/content";
import { localePath } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { pageJsonLd } from "../../_lib/jsonld";
import { PLANNED } from "../../_lib/planned";
import { JsonLd } from "../json-ld";
import { BUTTON_OUTLINE, BUTTON_PRIMARY } from "../control";
import { SiteFrame } from "../layout/site-frame";
import { CodeBlock } from "../mdx/code-block";
import { PlannedList } from "../mdx/page-lists";
import { PageContent } from "../mdx/page-content";
import { LazyPlayground } from "./play-lazy";

// What OKUI is built with. A fact for each, not a claim.
const WORKS_WITH = ["shadcn CLI", "UI SDK", "Tailwind CSS v4", "Hugeicons"];

export function HomePage({ page }: { page: Page }) {
  const { locale } = page;
  const m = siteMessages[locale];
  return (
    <SiteFrame locale={locale} current="/">
      <JsonLd data={pageJsonLd(page)} />
      <section className="hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="hero-title ok-text">
          {m.heroTitle}
        </h1>
        <p className="hero-lead ok-text">{page.description}</p>
        <div className="hero-install">
          <CodeBlock code="bunx --bun shadcn@latest add @okui/icon" lang="bash" locale={locale} />
          <p>{m.heroNote}</p>
        </div>
        <div className="hero-actions">
          <Link href={localePath(locale, "/components")} className={BUTTON_PRIMARY}>
            {m.browseComponents}
          </Link>
          <Link href={localePath(locale, "/installation")} className={BUTTON_OUTLINE}>
            {m.readInstallation}
          </Link>
        </div>
        <p className="hero-works">
          <span>{m.worksWith}</span>
          <span dir="ltr" className="hero-works-list">
            {WORKS_WITH.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </span>
        </p>
      </section>

      <section className="home-section" aria-labelledby="play-title">
        <h2 id="play-title" className="home-heading ok-text">
          {m.playTitle}
        </h2>
        <p className="home-lead ok-text">{m.playLead}</p>
        <LazyPlayground locale={locale} />
      </section>

      <section className="home-section home-prose" aria-label={page.title}>
        <div className="prose ok-text">
          <PageContent page={page} />
        </div>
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
    </SiteFrame>
  );
}
