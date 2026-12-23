// SPDX-License-Identifier: Apache-2.0

import { getPage } from "../../_lib/content";
import type { Locale } from "../../_lib/locale";
import { pageJsonLd } from "../../_lib/jsonld";
import { appPageMetadata } from "../../_lib/routes";
import { SiteFrame } from "../layout/site-frame";
import { JsonLd } from "../json-ld";
import { PageContent } from "../mdx/page-content";
import { CreateApp } from "./create-app";

/** The Create page is an app, not a docs page, but its words live in content/<locale>/create.mdx so every generator that lists pages lists it. */
export const createMetadata = (locale: Locale) => appPageMetadata(locale, "create");

export function CreatePage({ locale }: { locale: Locale }) {
  const page = getPage(locale, ["create"]);
  // The site's own header, the same as every page; the tool fills the room below it, with no footer.
  // The page's words are under the tool: its structured data lists the FAQ, so the page shows it.
  return (
    <SiteFrame locale={locale} current="/create" footer={false}>
      {page ? <JsonLd data={pageJsonLd(page)} /> : null}
      <CreateApp locale={locale} />
      {page ? (
        <div className="create-words prose ok-text">
          <PageContent page={page} />
        </div>
      ) : null}
    </SiteFrame>
  );
}
