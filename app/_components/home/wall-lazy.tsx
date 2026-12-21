// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";

// The hero and the wall are home-only. Home and docs pages are one route, so importing them
// directly would put that code on every docs page; as chunks of their own they load on the home
// page only. They still render on the server, so the page arrives drawn. No loading fallback:
// one would stream empty shells first and hide the claim until the swap. The hero is its own
// chunk, so on a client navigation the claim can show while the wall of scenes is still loading.
export const LazyHero = dynamic(() => import("./home-hero").then((module) => module.HomeHero));

export const LazyWall = dynamic(() => import("./wall/wall").then((module) => module.Wall));
