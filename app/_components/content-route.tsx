// SPDX-License-Identifier: Apache-2.0
// What app/<locale>/[[...slug]]/page.tsx and not-found.tsx do, once for both locales.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getPage, getPages } from "../_lib/content";
import { localePath, type Locale } from "../_lib/locale";
import { siteMessages } from "../_lib/messages";
import { PageView } from "./page-view";

export type RouteProps = { params: Promise<{ slug?: string[] }> };

export function contentParams(locale: Locale) {
  return getPages(locale).map((page) => ({ slug: page.slug }));
}

export async function contentMetadata(locale: Locale, { params }: RouteProps): Promise<Metadata> {
  const page = getPage(locale, (await params).slug ?? []);
  // The page itself calls notFound(); doing it here would skip the layout.
  if (!page) return {};
  // The home page is titled by the site name alone.
  return {
    title: page.kind === "home" ? { absolute: page.title } : page.title,
    description: page.description,
  };
}

export async function ContentRoute({ locale, params }: RouteProps & { locale: Locale }) {
  const page = getPage(locale, (await params).slug ?? []);
  if (!page) notFound();
  return <PageView page={page} />;
}

export function NotFoundView({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  return (
    <section>
      <h1 className="text-3xl font-semibold">{m.notFoundTitle}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{m.notFoundBody}</p>
      <p className="mt-6">
        <Link className="ok-focus-ring underline underline-offset-4" href={localePath(locale, "/")}>
          {m.backHome}
        </Link>
      </p>
    </section>
  );
}
