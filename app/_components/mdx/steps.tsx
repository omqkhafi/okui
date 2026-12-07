// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

// Numbers the h3 headings inside it, with a rail down the side. Plain Markdown headings, so the
// steps show in "On this page" and survive the Markdown export unchanged.
export function Steps({ children }: { children: ReactNode }) {
  return <div className="steps">{children}</div>;
}
