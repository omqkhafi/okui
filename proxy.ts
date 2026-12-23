// SPDX-License-Identifier: Apache-2.0
import { NextResponse, type NextRequest } from "next/server";

import { lookFromCookieHeader, lookSegment } from "./app/_lib/look-cookie";
import { isLocale, localePath, preferredLocale } from "./app/_lib/locale";
import { prefersMarkdown } from "./app/_lib/negotiate";

// Every page lives under /en or /ar. A path without a locale goes to the matching page in the
// locale the browser prefers (English unless Arabic is clearly preferred). A page asked for with
// `Accept: text/markdown` answers with its Markdown twin, so the response varies by Accept: both
// branches add `Vary: Accept`. Next keeps it on the Markdown response and drops it from the
// prerendered HTML, which the request spec (tests/e2e/aeo.e2e.ts) does not rely on.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first)) {
    const markdown = prefersMarkdown(request.headers.get("accept"));
    const path = pathname.replace(/\/$/, "");
    // The home page and the docs are drawn in the reader's field variant and focus ring when a
    // cookie names them (look-cookie.ts); Create, Colors and the rest never are.
    const look =
      !markdown && (path === `/${first}` || path.startsWith(`/${first}/docs`))
        ? lookFromCookieHeader(request.headers.get("cookie"))
        : null;
    const response = markdown
      ? NextResponse.rewrite(new URL(`/twin${path}${search}`, request.url))
      : look
        ? NextResponse.rewrite(
            new URL(
              `/${first}/${lookSegment(look)}${path.slice(first.length + 1)}${search}`,
              request.url,
            ),
          )
        : NextResponse.next();
    response.headers.append("Vary", "Accept");
    // Meant for shared caches. Next drops it from a prerendered page's response (it keeps the
    // Accept one only on the Markdown response), so a CDN in front must be set to bypass its cache
    // for requests with an `ok-look` cookie (see AGENTS.md, "Look on first paint").
    if (look) response.headers.append("Vary", "Cookie");
    return response;
  }
  const locale = preferredLocale(request.headers.get("accept-language"));
  const response = NextResponse.redirect(
    new URL(localePath(locale, pathname) + search, request.url),
  );
  response.headers.set("Vary", "Accept-Language");
  return response;
}

// Skips the registry (/r and its short address /init), the lab review pages (/lab), Next internals and anything with a file
// extension: the Markdown twins (`/en/docs/components/button.md`) and the llms files are reached by a
// rewrite in next.config.ts, not here.
export const config = { matcher: ["/((?!_next/|r/|init$|lab/|.*\\..*).*)"] };
