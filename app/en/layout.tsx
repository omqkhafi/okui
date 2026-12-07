// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SiteRoot } from "../_components/layout/site-root";

export const metadata: Metadata = { title: { default: "OKUI", template: "%s · OKUI" } };

export default function Layout({ children }: { children: ReactNode }) {
  return <SiteRoot locale="en">{children}</SiteRoot>;
}
