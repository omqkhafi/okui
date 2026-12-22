// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";

import { CREATE_CONTENT, type ContentLang } from "../../_lib/create-content";
import type { Scene } from "../../_lib/create-state";
import { SceneSkeleton } from "./create-skeleton";

// Each scene is its own chunk, and only the one on show is fetched: the page's first paint is the
// controls and the frame, and a reader who never leaves the opening screen never downloads the rest.
const loading = () => <SceneSkeleton />;
const AssistantScene = dynamic(() => import("./scenes/assistant"), { loading });
const AnalyticsScene = dynamic(() => import("./scenes/analytics"), { loading });
const BookingScene = dynamic(() => import("./scenes/booking"), { loading });
const FinanceScene = dynamic(() => import("./scenes/finance"), { loading });
const LaunchScene = dynamic(() => import("./scenes/launch"), { loading });

/** The screen on show, in the language of the preview. */
export function CreateScene({ scene, lang }: { scene: Scene; lang: ContentLang }) {
  const content = CREATE_CONTENT[lang];
  switch (scene) {
    case "analytics":
      return <AnalyticsScene key={lang} c={content.analytics} />;
    case "booking":
      return <BookingScene key={lang} c={content.booking} lang={lang} />;
    case "finance":
      return <FinanceScene key={lang} c={content.finance} lang={lang} />;
    case "launch":
      return <LaunchScene key={lang} c={content.launch} />;
    default:
      return <AssistantScene key={lang} c={content.assistant} />;
  }
}
