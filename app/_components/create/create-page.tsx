// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { getPage } from "../../_lib/content";
import type { Locale } from "../../_lib/locale";
import { pageJsonLd } from "../../_lib/jsonld";
import { alternateLanguages, routeOf } from "../../_lib/routes";
import { SiteFrame } from "../layout/site-frame";
import { JsonLd } from "../json-ld";
import { CreateApp } from "./create-app";

/** The Create page is an app, not a docs page, but its words live in content/<locale>/create.mdx so every generator that lists pages lists it. */
export function createMetadata(locale: Locale): Metadata {
  const page = getPage(locale, ["create"]);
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

export function CreatePage({ locale }: { locale: Locale }) {
  const page = getPage(locale, ["create"]);
  // The site's own header, the same as every page; the tool fills the room below it, with no footer.
  return (
    <SiteFrame locale={locale} current="/create" footer={false}>
      {page ? <JsonLd data={pageJsonLd(page)} /> : null}
      <CreateApp locale={locale} />
    </SiteFrame>
  );
}
