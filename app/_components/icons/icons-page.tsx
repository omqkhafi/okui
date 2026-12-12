// SPDX-License-Identifier: Apache-2.0
import { preload } from "react-dom";

import { getPage } from "../../_lib/content";
import { readIconCategories } from "../../_lib/icon-set";
import { iconCount } from "../../_lib/icons-view";
import { pageJsonLd } from "../../_lib/jsonld";
import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { appPageMetadata } from "../../_lib/routes";
import { JsonLd } from "../json-ld";
import { SiteFrame } from "../layout/site-frame";
import { PageContent } from "../mdx/page-content";
import { IconGroups } from "./icon-groups";
import { IconsApp } from "./icons-app";

/** Icons is a page of its own, outside the docs, but its words live in content/<locale>/icons.mdx so every generator that lists pages lists it. */
export const iconsMetadata = (locale: Locale) => appPageMetadata(locale, "icons");

export function IconsPage({ locale }: { locale: Locale }) {
  const page = getPage(locale, ["icons"]);
  if (!page) return null;
  // The set is one static file the page asks for at once: no drawing is in its scripts.
  preload("/icons.json", { as: "fetch", crossOrigin: "anonymous" });
  const categories = readIconCategories();
  return (
    <SiteFrame locale={locale} current={page.path}>
      <JsonLd data={pageJsonLd(page)} />
      <div className="icons-page">
        <header className="icons-header">
          <h1 className="icons-title ok-text">{page.title}</h1>
          <p className="icons-note">{page.description}</p>
        </header>
        <IconsApp
          locale={locale}
          m={siteMessages[locale].iconsPage}
          categories={categories.map(({ id, name }) => ({ id, name }))}
          total={iconCount(categories)}
        />
        <div className="icons-about prose ok-text">
          <PageContent page={page} extra={{ IconGroups: () => <IconGroups locale={locale} /> }} />
        </div>
      </div>
    </SiteFrame>
  );
}
