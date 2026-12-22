// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";

// Home-only client code stays in its own chunks so docs pages sharing the `[[...slug]]` route
// never download it. Both still render on the server for immediate first paint.
export const LazyHero = dynamic(() => import("./home-hero").then((module) => module.HomeHero));

export const LazyShowcase = dynamic(() =>
  import("./home-showcase").then((module) => module.HomeShowcase),
);
