// SPDX-License-Identifier: Apache-2.0
// An OKUI preset as a registry item, so `shadcn init --preset <url>` can apply it:
// `bunx --bun shadcn@latest init --preset https://ui.omqkhafi.dev/r/preset/10003k.json`. The path
// holds the preset code (app/_lib/preset-code.ts), which is checked, decoded and turned into the item
// (app/_lib/preset-item.ts). Anything that is not a valid code is a 400 with the reason, never an
// item the caller did not ask for. The CLI adds `base`, `rtl` and `pointer` to the query; they are
// not read. The default preset is built with the site; every other code is made on request.
import { DEFAULT_PRESET, decodePreset, encodePreset } from "../../../_lib/preset-code";
import { presetItem } from "../../../_lib/preset-item";

export const dynamicParams = true;

export function generateStaticParams() {
  return [{ code: `${encodePreset(DEFAULT_PRESET)}.json` }];
}

// A code is at most 14 characters; a path far longer than that is not one, and is not decoded.
const MAX_SEGMENT = 24;

export async function GET(_request: Request, context: { params: Promise<{ code: string }> }) {
  const { code: segment } = await context.params;
  const code = segment.endsWith(".json") ? segment.slice(0, -".json".length) : segment;
  const result = code.length > MAX_SEGMENT ? null : decodePreset(code);
  if (!result?.ok) {
    return Response.json(
      { error: result?.error ?? "not an OKUI preset code" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }
  return Response.json(presetItem(result.choice));
}
