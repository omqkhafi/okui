// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { getPage } from "../../_lib/content";
import type { Locale } from "../../_lib/locale";
import { pageJsonLd } from "../../_lib/jsonld";
import { siteMessages } from "../../_lib/messages";
import { alternateLanguages, routeOf } from "../../_lib/routes";
import { SiteFrame } from "../layout/site-frame";
import { JsonLd } from "../json-ld";
import { PageContent } from "../mdx/page-content";
import { ColorsBar } from "./colors-bar";
import { ColorPalettes } from "./colors-palettes";

/** Colors is a page of its own, outside the docs, but its words live in content/<locale>/colors.mdx so every generator that lists pages lists it. */
export function colorsMetadata(locale: Locale): Metadata {
  const page = getPage(locale, ["colors"]);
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

export function ColorsPage({ locale }: { locale: Locale }) {
  const page = getPage(locale, ["colors"]);
  if (!page) return null;
  const m = siteMessages[locale].colorsPage;
  return (
    <SiteFrame locale={locale} current={page.path}>
      <JsonLd data={pageJsonLd(page)} />
      <div className="colors">
        <header className="colors-header">
          <h1 className="colors-title ok-text">{page.title}</h1>
          <p className="colors-note">{page.description}</p>
        </header>
        <ColorsBar m={m} />
        <div className="colors-main prose ok-text">
          <PageContent
            page={page}
            extra={{
              ColorPalettes: (props: { group: "neutrals" | "colors" }) => (
                <ColorPalettes {...props} m={m} />
              ),
            }}
          />
        </div>
      </div>
    </SiteFrame>
  );
}
