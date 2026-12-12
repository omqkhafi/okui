// SPDX-License-Identifier: Apache-2.0
// What app/<locale>/[[...slug]]/page.tsx, and not-found.tsx do, once for both locales.
import type { Metadata } from "next";
import { IntentLink as Link } from "./layout/intent-link";
import { notFound } from "next/navigation";

import { getPage, getPages } from "../_lib/content";
import { localePath, type Locale } from "../_lib/locale";
import { siteMessages } from "../_lib/messages";
import { splitLookSlug } from "../_lib/look-cookie";
import { servedScript } from "../_lib/preview-init";
import { alternateLanguages, routeOf } from "../_lib/routes";
import { ServerLook } from "../_lib/server-look";
import { REPO_URL } from "../_lib/site";
import { HomePage } from "./home/home-page";
import { ServedScript } from "./served-script";
import { DocPage } from "./layout/doc-page";
import { SearchTrigger } from "./layout/search";
import { SiteFrame } from "./layout/site-frame";

export type RouteProps = { params: Promise<{ slug?: string[] }> };

export function contentParams(locale: Locale) {
  // An app page has a route of its own, which wins over this one.
  return getPages(locale)
    .filter((page) => page.kind !== "app")
    .map((page) => ({ slug: page.slug }));
}

export async function contentMetadata(locale: Locale, { params }: RouteProps): Promise<Metadata> {
  const page = getPage(locale, splitLookSlug((await params).slug ?? []).slug);
  // The page itself calls notFound(); doing it here would skip the layout.
  if (!page) return {};
  // The home page is titled by the site name alone.
  const route = routeOf(page);
  return {
    title: page.kind === "home" ? { absolute: page.title } : page.title,
    description: page.description,
    // The page, the same page in the other language (and English as the default), and the page as Markdown.
    alternates: {
      canonical: route.url,
      languages: alternateLanguages(page),
      types: { "text/markdown": route.twinUrl },
    },
  };
}

export async function ContentRoute({ locale, params }: RouteProps & { locale: Locale }) {
  // A path that starts with a look (`/en/~soft-1/docs/...`, look-cookie.ts) is the same page drawn in
  // the field variant and focus ring a returning reader chose, which `proxy.ts` rewrites to when
  // their cookie names one. Nothing else differs, and the page is not reachable under that address
  // from outside: crawlers carry no cookie.
  const { look, slug } = splitLookSlug((await params).slug ?? []);
  const page = getPage(locale, slug);
  if (!page) notFound();
  const view = page.kind === "home" ? <HomePage page={page} /> : <DocPage page={page} />;
  if (!look) return view;
  return (
    <>
      <ServedScript code={servedScript(look)} />
      <ServerLook look={look}>{view}</ServerLook>
    </>
  );
}

export function NotFoundView({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const links = [
    { label: m.backHome, href: localePath(locale, "/") },
    { label: m.nav.docs, href: localePath(locale, "/docs") },
    { label: m.nav.components, href: localePath(locale, "/docs/components") },
    { label: m.nav.themes, href: localePath(locale, "/docs/themes") },
  ];
  return (
    <SiteFrame locale={locale}>
      <section className="not-found" aria-labelledby="not-found-title">
        <p className="not-found-code" aria-hidden="true">
          404
        </p>
        <h1 id="not-found-title" className="ok-text">
          {m.notFoundTitle}
        </h1>
        <p className="page-lead ok-text">{m.notFoundBody}</p>
        <SearchTrigger label={m.search} />
        <h2 className="not-found-links-title">{m.notFoundLinks}</h2>
        <ul className="not-found-links">
          {links.map((link) => (
            <li key={link.href}>
              <Link className="link-quiet ok-focus-ring" href={link.href}>
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <a className="link-quiet ok-focus-ring" href={REPO_URL}>
              {m.repository}
            </a>
          </li>
        </ul>
      </section>
    </SiteFrame>
  );
}
