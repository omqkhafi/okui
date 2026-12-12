// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";

// Marquee carries Button for its pause control. Home and docs pages are one route, so importing it
// directly would put Button's code on every docs page; as a chunk of its own it loads on the home
// page only. Both are still rendered on the server, so the rows are in the page before it arrives.
export const LazyMarquee = dynamic(() =>
  import("@/components/okui/marquee").then((module) => module.Marquee),
);
export const LazyMarqueeGroup = dynamic(() =>
  import("@/components/okui/marquee").then((module) => module.MarqueeGroup),
);
