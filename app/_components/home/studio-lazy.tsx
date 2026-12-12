// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";

// The studio carries the wall and the install line. Home and docs pages are one route, so importing it
// directly would put that code on every docs page; as a chunk of its own it loads on the home page
// only (see band-lazy.tsx). It is still rendered on the server, so the page arrives drawn.
export const LazyInstallLine = dynamic(() =>
  import("./studio").then((module) => module.InstallLine),
);
export const LazyWall = dynamic(() => import("./studio").then((module) => module.Wall));
