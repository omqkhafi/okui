// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";

// The wall carries its scenes. Home and docs pages are one route, so importing it directly would
// put that code on every docs page; as a chunk of its own it loads on the home page only. It is
// still rendered on the server, so the page arrives drawn.
export const LazyWall = dynamic(() => import("./wall/wall").then((module) => module.Wall));
