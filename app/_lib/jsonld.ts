// SPDX-License-Identifier: Apache-2.0
// The structured data of a page, derived from its content and the site constants. Nothing here is
// written per page: titles and descriptions come from the frontmatter, the breadcrumb from the
// path, and the FAQ from the same syntax tree the page renders.
import { getPageByPath, type Page } from "./content";
import { LOCALES } from "./locale";
import { routeOf } from "./routes";
import { SAME_AS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

type JsonLdNode = { "@type": string; [key: string]: unknown };
type JsonLdDocument = { "@context": "https://schema.org"; "@graph": JsonLdNode[] };

const WEBSITE_ID = `${SITE_URL}/#website`;
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

const organization = (): JsonLdNode => ({
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  sameAs: [...SAME_AS],
});

const website = (page: Page): JsonLdNode => ({
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: SITE_NAME,
  url: SITE_URL,
  description: page.description,
  inLanguage: [...LOCALES],
  publisher: { "@id": ORGANIZATION_ID },
});

// The pages above this one: the home page, then every parent path that is a page.
function trail(page: Page): Page[] {
  const home = getPageByPath(page.locale, "/");
  const parents = page.slug
    .slice(0, -1)
    .map((_, i) => getPageByPath(page.locale, `/${page.slug.slice(0, i + 1).join("/")}`));
  return [home, ...parents, page].filter((entry): entry is Page => entry !== undefined);
}

const breadcrumb = (page: Page): JsonLdNode => ({
  "@type": "BreadcrumbList",
  "@id": `${routeOf(page).url}#breadcrumb`,
  itemListElement: trail(page).map((entry, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: entry.title,
    item: routeOf(entry).url,
  })),
});

const article = (page: Page): JsonLdNode => {
  const { url } = routeOf(page);
  return {
    "@type": "TechArticle",
    "@id": `${url}#article`,
    headline: page.title,
    description: page.description,
    url,
    inLanguage: page.locale,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", "@id": ORGANIZATION_ID, name: SITE_NAME, url: SITE_URL },
    breadcrumb: { "@id": `${url}#breadcrumb` },
  };
};

const faqPage = (page: Page): JsonLdNode => {
  const { url } = routeOf(page);
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    inLanguage: page.locale,
    mainEntity: page.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
};

/** The home page: WebSite and Organization. Every other page: BreadcrumbList and TechArticle, and FAQPage when it has a FAQ. */
export function pageJsonLd(page: Page): JsonLdDocument {
  const graph =
    page.kind === "home"
      ? [website(page), organization()]
      : [breadcrumb(page), article(page), ...(page.faq.length > 0 ? [faqPage(page)] : [])];
  return { "@context": "https://schema.org", "@graph": graph };
}
