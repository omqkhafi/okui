// SPDX-License-Identifier: Apache-2.0
// Every route of the docs, in both languages, with its Markdown twin. llms.txt, the sitemap, the
// hreflang links, the twin route and the tests all list pages from here.
import type { Metadata } from "next";

import { getPage, getPages, type Page } from "./content";
import { LOCALES, localePath, type Locale } from "./locale";
import { absoluteUrl } from "./site";

export type SiteRoute = {
  locale: Locale;
  page: Page;
  /** The page, for example "/en/docs/components/button". */
  path: string;
  url: string;
  /** Its Markdown twin: the same path with `.md`, so "/en/docs/components/button.md" and "/en.md". */
  twinPath: string;
  twinUrl: string;
};

export function routeOf(page: Page): SiteRoute {
  const path = localePath(page.locale, page.path);
  const twinPath = `${path}.md`;
  return {
    locale: page.locale,
    page,
    path,
    url: absoluteUrl(path),
    twinPath,
    twinUrl: absoluteUrl(twinPath),
  };
}

export function siteRoutes(locale?: Locale): SiteRoute[] {
  return (locale ? [locale] : LOCALES).flatMap((l) => getPages(l).map(routeOf));
}

/** The hreflang table of a page: each language, and English as the default. */
export function alternateLanguages(page: Page): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    const sibling = locale === page.locale ? page : getPage(locale, page.slug);
    if (sibling) languages[locale] = routeOf(sibling).url;
  }
  if (languages.en) languages["x-default"] = languages.en;
  return languages;
}

/** The metadata of a page that is an app, not a docs page: its words are content/<locale>/<name>.mdx. */
export function appPageMetadata(locale: Locale, name: string): Metadata {
  const page = getPage(locale, [name]);
  if (!page) return {};
  const route = routeOf(page);
  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: route.url,
      languages: alternateLanguages(page),
      types: { "text/markdown": route.twinUrl },
    },
  };
}
