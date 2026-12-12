// SPDX-License-Identifier: Apache-2.0
"use client";

// A script for the HTML the server sends, which the browser runs while it parses the page. React
// never runs a script it creates itself, and says so when a move inside the site draws this one, so
// there it is marked as data.
export function ServedScript({ code }: { code: string }) {
  return (
    <script
      dangerouslySetInnerHTML={{ __html: code }}
      suppressHydrationWarning
      type={typeof window === "undefined" ? undefined : "text/plain"}
    />
  );
}
