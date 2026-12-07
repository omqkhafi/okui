// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SiteRoot } from "../_components/layout/site-root";
import "./lab.css";

// Review pages for the team. They are not part of the site: no locale, no sidebar, no search
// index and no sitemap, and robots are told to stay away.
export const metadata: Metadata = {
  title: { default: "Lab", template: "%s · OKUI lab" },
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteRoot locale="en">{children}</SiteRoot>;
}
