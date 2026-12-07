// SPDX-License-Identifier: Apache-2.0
import { NextResponse, type NextRequest } from "next/server";

import { isLocale, localePath, preferredLocale } from "./app/_lib/locale";

// Every page lives under /en or /ar. A path without a locale goes to the matching page in the
// locale the browser prefers (English unless Arabic is clearly preferred).
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first)) return NextResponse.next();
  const locale = preferredLocale(request.headers.get("accept-language"));
  const response = NextResponse.redirect(
    new URL(localePath(locale, pathname) + search, request.url),
  );
  response.headers.set("Vary", "Accept-Language");
  return response;
}

// Skips the registry (/r), the lab review pages (/lab), Next internals and anything with a file
// extension.
export const config = { matcher: ["/((?!_next/|r/|lab/|.*\\..*).*)"] };
