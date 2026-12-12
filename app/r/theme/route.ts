// SPDX-License-Identifier: Apache-2.0
// A theme of your own as a registry item, so the shadcn CLI can install what the generator made:
// `bunx --bun shadcn@latest add "https://ui.omqkhafi.dev/r/theme?base=zinc&accent=custom&color=e11d48"`.
// The query is the generator's own (app/_lib/theme-gen.ts); anything that is not valid is a 400 with
// the reason, never a theme the caller did not ask for. The preset items (`theme-zinc`,
// `theme-accent-blue`) are static files in /r; this route is for the choices they do not cover.
import { customItem, paramsToChoice } from "../../_lib/theme-gen";

export function GET(request: Request) {
  const result = paramsToChoice(new URL(request.url).searchParams);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  return Response.json({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...customItem(result.choice),
  });
}
