// SPDX-License-Identifier: Apache-2.0
// The whole icon set for the Icons page, written at build time (see app/_lib/icon-set.ts).
import { readIconSet } from "../_lib/icon-set";

export const dynamic = "force-static";

export const GET = () => Response.json(readIconSet());
