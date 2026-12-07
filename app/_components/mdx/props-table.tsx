// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

// A Markdown table of props: prop, type, default, description. The wrapper scrolls on narrow
// screens and the type and default columns read LTR inside RTL pages.
export function PropsTable({ children }: { children: ReactNode }) {
  return <div className="props-table">{children}</div>;
}
