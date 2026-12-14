// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";

import { CREATE_CONTENT, type ContentLang } from "../../_lib/create-content";
import type { Scene } from "../../_lib/create-state";
import { SceneSkeleton } from "./create-skeleton";

// Each scene is its own chunk, and only the one on show is fetched: the page's first paint is the
// controls and the frame, and a reader who never leaves the dashboard never downloads the inbox.
// A scene still renders on the server for the first one.
const loading = () => <SceneSkeleton />;
const DashboardScene = dynamic(() => import("./scenes/dashboard"), { loading });
const SettingsScene = dynamic(() => import("./scenes/settings"), { loading });
const SignInScene = dynamic(() => import("./scenes/signin"), { loading });
const InboxScene = dynamic(() => import("./scenes/inbox"), { loading });
const BillingScene = dynamic(() => import("./scenes/billing"), { loading });

/** The screen on show, in the language of the preview. */
export function CreateScene({ scene, lang }: { scene: Scene; lang: ContentLang }) {
  const content = CREATE_CONTENT[lang];
  switch (scene) {
    case "settings":
      return <SettingsScene key={lang} c={content.settings} lang={lang} />;
    case "signin":
      return <SignInScene key={lang} c={content.signin} />;
    case "inbox":
      return <InboxScene key={lang} c={content.inbox} />;
    case "billing":
      return <BillingScene key={lang} c={content.billing} lang={lang} />;
    default:
      return <DashboardScene key={lang} c={content.dashboard} />;
  }
}
