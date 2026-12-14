// SPDX-License-Identifier: Apache-2.0
import { IntentLink as Link } from "../layout/intent-link";

import { Icon } from "@/components/okui/icon";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

import { getPageByPath, getPages, type Page } from "../../_lib/content";
import { localePath } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { pageJsonLd } from "../../_lib/jsonld";
import { PLANNED } from "../../_lib/planned";
import { JsonLd } from "../json-ld";
import { BUTTON_OUTLINE, BUTTON_PRIMARY } from "../control";
import { SiteFrame } from "../layout/site-frame";
import { PlannedList } from "../mdx/page-lists";
import { LazyWall } from "./wall-lazy";
import { HeroGlow } from "./hero-glow";
import { HomeLook } from "./home-look";
import type { WallTile } from "./wall/wall";
import { WorksWith } from "./works-with";

// The scenes of the wall, in order: how many of the twelve columns each takes, the registry items
// it is built from, and the pages named under it.
const WALL: [scene: WallTile["scene"], span: WallTile["span"], items: string[], pages: string[]][] =
  [
    [
      "composer",
      7,
      ["beam", "wave", "textarea", "segmented", "button", "badge", "card", "kbd", "loader"],
      ["beam", "wave", "textarea", "kbd"],
    ],
    ["revenue", 5, ["area-chart", "badge", "segmented", "card"], ["area-chart", "badge"]],
    [
      "transfer",
      5,
      ["slide-button", "input", "avatar", "segmented", "beam"],
      ["button/slide", "input/number", "avatar"],
    ],
    ["booking", 4, ["slot-picker", "wave", "avatar", "button"], ["slot-picker", "wave"]],
    ["release", 4, ["timeline", "hold-button", "beam", "card"], ["timeline", "button/hold"]],
    ["commands", 4, ["command", "kbd", "card"], ["command", "kbd"]],
    ["storage", 4, ["gauge-chart", "button", "card"], ["gauge-chart"]],
    ["verify", 4, ["input", "button", "card"], ["input/code"]],
    [
      "preferences",
      4,
      ["switch", "slider", "segmented", "field"],
      ["switch", "slider", "segmented"],
    ],
  ];

const WALL_LANGS = ["en", "ar"] as const;

export function HomePage({ page }: { page: Page }) {
  const { locale } = page;
  const m = siteMessages[locale];
  // One entry for each registry item that has a page: a page below another shares its item.
  const components = getPages(locale).filter(
    (entry) => entry.kind === "component" && !entry.parent,
  );
  // The wall turns between the languages, so each tile takes its links in both.
  const tiles: WallTile[] = WALL.map(([scene, span, items, pages]) => {
    const parts = (lang: (typeof WALL_LANGS)[number]) =>
      pages.flatMap((page) => {
        const path = `/docs/components/${page}`;
        const entry = getPageByPath(lang, path);
        return entry ? [{ title: entry.title, href: localePath(lang, path) }] : [];
      });
    return { scene, span, items, parts: { en: parts("en"), ar: parts("ar") } };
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
              <Icon icon={ChevronRightIcon} size={14} />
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
              <Link href={localePath(locale, "/create")} className={BUTTON_OUTLINE}>
                {m.nav.create}
              </Link>
            </div>
          </div>
          <WorksWith label={m.worksWith} />
          <LazyWall locale={locale} tiles={tiles} />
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
    </HomeLook>
  );
}
