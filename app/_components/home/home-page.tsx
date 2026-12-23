// SPDX-License-Identifier: Apache-2.0
import { version } from "../../../package.json";
import { CATEGORIES, getPageByPath, getPages, type Category, type Page } from "../../_lib/content";
import { readIconCategories } from "../../_lib/icon-set";
import { pageJsonLd } from "../../_lib/jsonld";
import { siteMessages } from "../../_lib/messages";
import { PLANNED } from "../../_lib/planned";
import { JsonLd } from "../json-ld";
import { SiteFrame } from "../layout/site-frame";
import { PlannedList } from "../mdx/page-lists";
import { HomeLook } from "./home-look";
import type { ShowcaseCategory, ShowcaseItem } from "./home-showcase";
import type { SpecimenId } from "./specimens";
import { LazyHero, LazyShowcase } from "./wall-lazy";

// Sixteen curated featured specimens covering all twelve component categories.
// Four columns on desktop = four full rows with zero orphans.
const FEATURED: ReadonlyArray<[path: string, specimen: SpecimenId]> = [
  ["/docs/components/prompt-input", "chat"],
  ["/docs/components/area-chart", "area-chart"],
  ["/docs/components/button/hold", "hold-button"],
  ["/docs/components/command", "command"],
  ["/docs/components/slot-picker", "slot-picker"],
  ["/docs/components/input/code", "code-input"],
  ["/docs/components/gauge-chart", "gauge-chart"],
  ["/docs/components/timeline", "timeline"],
  ["/docs/components/trace", "trace"],
  ["/docs/components/table", "table"],
  ["/docs/components/slider", "slider"],
  ["/docs/components/dialog", "dialog"],
  ["/docs/components/undo-toast", "undo-toast"],
  ["/docs/components/date-picker", "date-picker"],
  ["/docs/components/beam", "beam"],
  ["/docs/components/card", "card"],
];

function summarize(text: string, max = 105): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const space = slice.lastIndexOf(" ");
  return `${(space > 0 ? slice.slice(0, space) : slice).trimEnd()}…`;
}

function buildShowcaseData() {
  const enPages = getPages("en");
  const arByPath = new Map(getPages("ar").map((p) => [p.path, p]));
  const topComponents = enPages.filter((p) => p.kind === "component" && !p.parent);

  const seen = new Set<string>();
  const items: ShowcaseItem[] = [];

  const pushEntry = (enPage: Page, specimen?: SpecimenId) => {
    if (!enPage.item || seen.has(enPage.path)) return;
    const parent = enPage.parent ? getPageByPath("en", enPage.parent) : undefined;
    const category = enPage.category ?? parent?.category;
    if (!category) return;
    seen.add(enPage.path);
    const arPage = arByPath.get(enPage.path);
    items.push({
      id: enPage.path,
      path: enPage.path,
      item: enPage.item,
      category,
      ...(specimen ? { specimen } : {}),
      title: { en: enPage.title, ar: arPage?.title ?? enPage.title },
      description: {
        en: summarize(enPage.description),
        ar: summarize(arPage?.description ?? enPage.description),
      },
    });
  };

  for (const [path, specimen] of FEATURED) {
    const page = getPageByPath("en", path);
    if (page) pushEntry(page, specimen);
  }
  for (const page of topComponents) {
    pushEntry(page);
  }

  const counts = new Map<Category, number>();
  for (const entry of items) {
    counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
  }
  const categories: ShowcaseCategory[] = CATEGORIES.filter((id) => (counts.get(id) ?? 0) > 0).map(
    (id) => ({ id, count: counts.get(id) ?? 0 }),
  );

  const iconCount = readIconCategories().reduce(
    (total, cat) => total + cat.subcategories.reduce((sum, sub) => sum + sub.icons.length, 0),
    0,
  );

  return {
    items,
    categories,
    componentCount: topComponents.length,
    iconCount,
  };
}

export function HomePage({ page }: { page: Page }) {
  const { locale } = page;
  const m = siteMessages[locale];
  const { items, categories, componentCount, iconCount } = buildShowcaseData();

  return (
    <HomeLook>
      <SiteFrame locale={locale} current="/">
        <JsonLd data={pageJsonLd(page)} />
        <section className="hero" aria-labelledby="hero-title">
          <LazyHero
            locale={locale}
            version={version}
            componentCount={componentCount}
            iconCount={iconCount}
          />
          <LazyShowcase
            locale={locale}
            items={items}
            categories={categories}
            componentCount={componentCount}
            iconCount={iconCount}
          />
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
