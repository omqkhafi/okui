// SPDX-License-Identifier: Apache-2.0
import type { MetadataRoute } from "next";

import { alternateLanguages, siteRoutes } from "./_lib/routes";

export const dynamic = "force-static";

// Every page once per language, each with its alternates, so a crawler sees both pages and that
// they belong together. The same table feeds the hreflang links of the page itself.
export default function sitemap(): MetadataRoute.Sitemap {
  return siteRoutes().map((route) => ({
    url: route.url,
    alternates: { languages: alternateLanguages(route.page) },
  }));
}
