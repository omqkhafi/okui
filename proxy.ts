// SPDX-License-Identifier: Apache-2.0
import { NextResponse, type NextRequest } from "next/server";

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
    const response = markdown
      ? NextResponse.rewrite(new URL(`/twin${pathname.replace(/\/$/, "")}${search}`, request.url))
      : NextResponse.next();
    response.headers.append("Vary", "Accept");
    return response;
  }
  const locale = preferredLocale(request.headers.get("accept-language"));
  const response = NextResponse.redirect(
    new URL(localePath(locale, pathname) + search, request.url),
  );
  response.headers.set("Vary", "Accept-Language");
  return response;
}

// Skips the registry (/r), the lab review pages (/lab), Next internals and anything with a file
// extension: the Markdown twins (`/en/docs/components/button.md`) and the llms files are reached by a
// rewrite in next.config.ts, not here.
export const config = { matcher: ["/((?!_next/|r/|lab/|.*\\..*).*)"] };
