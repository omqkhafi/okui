// SPDX-License-Identifier: Apache-2.0
import { join } from "node:path";

import { decodePreset } from "../../../app/_lib/preset-code";
import { presetItem } from "../../../app/_lib/preset-item";
import { SITE_URL } from "../../../app/_lib/site";
import { run } from "./run";

export const repoRoot = join(import.meta.dir, "..", "..", "..");

// Builds public/r from registry.json and serves it. Hosts reach it through a `@okui` registry entry.
// `/preset/<code>.json` is what the site's route serves: the same builder, with the registry entry
// pointed here. The static `init.json` names the site as its registry, so the site's address is
// rewritten to this server's in what it serves.
export async function serveRegistry(log: string) {
  await run(["bun", "run", "registry:build"], { cwd: repoRoot, log });
  const root = join(repoRoot, "public", "r");
  // Known once the server listens; the handler reads it per request.
  let origin = "";
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      const name = new URL(request.url).pathname.replace(/^\/+/, "");
      const preset = /^preset\/([\da-z]+)\.json$/.exec(name);
      if (preset) {
        const result = decodePreset(preset[1]!);
        if (!result.ok) return Response.json({ error: result.error }, { status: 400 });
        return Response.json(presetItem(result.choice, { registry: `${origin}/{name}.json` }));
      }
      if (!/^[\w-]+\.json$/.test(name)) return new Response("not found", { status: 404 });
      const file = Bun.file(join(root, name));
      if (!(await file.exists())) return new Response("not found", { status: 404 });
      if (name !== "init.json") return new Response(file);
      return new Response((await file.text()).replaceAll(`${SITE_URL}/r/`, `${origin}/`), {
        headers: { "Content-Type": "application/json" },
      });
    },
  });
  origin = `http://127.0.0.1:${server.port}`;
  return {
    origin,
    // The value a host puts under `registries["@okui"]` in components.json.
    template: `${origin}/{name}.json`,
    itemUrl: (item: string) => `${origin}/${item}.json`,
    // The default preset, and the item of a preset code, as `init --preset <url>` takes them.
    initUrl: `${origin}/init.json`,
    presetUrl: (code: string) => `${origin}/preset/${code}.json`,
    stop: () => server.stop(true),
  };
}

export type ServedRegistry = Awaited<ReturnType<typeof serveRegistry>>;
