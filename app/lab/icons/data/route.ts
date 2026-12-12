// SPDX-License-Identifier: Apache-2.0
// The lab page draws every icon of icons/source, not only the generated modules, so the drawings are
// one static file it fetches rather than code in its bundle. It keeps the designer's review marks.
import { readIconSet } from "../../../_lib/icon-set";

export const dynamic = "force-static";

export const GET = () => Response.json(readIconSet({ review: true }));
