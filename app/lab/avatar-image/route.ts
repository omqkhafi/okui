// SPDX-License-Identifier: Apache-2.0

// A picture for the Avatar specs, with the things a spec needs to decide: how long it takes
// (`delay`, in milliseconds), whether it can be cached (`cache`), whether it fails (`fail`) and
// its color. It is a fixture, not a demo.
// Read at request time: the delay and the failure are the point.
export const dynamic = "force-dynamic";

const PALETTE: Record<string, string> = {
  blue: "#3b6fd8",
  green: "#2f8f5b",
  rose: "#c4476b",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const delay = Number(searchParams.get("delay") ?? 0);
  if (delay > 0) await new Promise((resolve) => setTimeout(resolve, Math.min(delay, 10_000)));

  if (searchParams.get("fail")) return new Response("Not found", { status: 404 });

  const fill = PALETTE[searchParams.get("color") ?? "blue"] ?? PALETTE["blue"];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="${fill}"/><circle cx="48" cy="38" r="16" fill="#fff" opacity=".85"/><path d="M16 96a32 32 0 0 1 64 0z" fill="#fff" opacity=".85"/></svg>`;
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": searchParams.get("cache") ? "public, max-age=3600, immutable" : "no-store",
    },
  });
}
