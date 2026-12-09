// SPDX-License-Identifier: Apache-2.0
// The Markdown twin of a docs page. Two public URLs reach it, both by rewrite: the `.md` suffix
// (next.config.ts) and `Accept: text/markdown` on the page URL (proxy.ts). The body is
// pageToMarkdown, the same text "Copy page" copies. Prerendered at build time, one file per page.
import { getPage } from "../../../_lib/content";
import { isLocale } from "../../../_lib/locale";
import { pageToMarkdown } from "../../../_lib/markdown";
import { routeOf, siteRoutes } from "../../../_lib/routes";

export const dynamic = "force-static";
export const dynamicParams = false;

type Context = { params: Promise<{ locale: string; slug?: string[] }> };

export const generateStaticParams = () =>
  siteRoutes().map((route) => ({ locale: route.locale, slug: route.page.slug }));

export async function GET(_request: Request, { params }: Context) {
  const { locale, slug = [] } = await params;
  const page = isLocale(locale) ? getPage(locale, slug) : undefined;
  if (!page) return new Response("Not found", { status: 404 });
  return new Response(`${pageToMarkdown(page)}\n`, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // Search engines should index the page, not its twin.
      Link: `<${routeOf(page).url}>; rel="canonical"`,
    },
  });
}
