// SPDX-License-Identifier: Apache-2.0
import type { MetadataRoute } from "next";

import { ALLOW, CRAWLERS, DISALLOW } from "./_lib/crawlers";
import { absoluteUrl } from "./_lib/site";

export const dynamic = "force-static";

// The listed crawlers are named so that their permission is a statement, not a default; every
// other crawler gets the same rules.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: [...CRAWLERS], allow: ALLOW, disallow: DISALLOW },
      { userAgent: "*", allow: ALLOW, disallow: DISALLOW },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
