// SPDX-License-Identifier: Apache-2.0
import { buildSearchIndex } from "../../_lib/search-index";

// Built once at build time, from the same content as the pages.
export const dynamic = "force-static";

export const GET = () => Response.json(buildSearchIndex("ar"));
