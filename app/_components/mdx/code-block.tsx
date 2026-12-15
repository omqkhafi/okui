// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

import { Code } from "@/components/okui/code";

import { cn } from "../../_lib/utils";

// The docs show code with the Code component, the one OKUI ships. A fence with a title shows it as
// the file name in the header; one without has its copy button in the corner. The block is always
// LTR, also on Arabic pages. `lines` is a comma list of line numbers to mark, which the fence
// writes as {2,4-5}.
export function CodeBlock({
  code,
  lang = "text",
  title,
  lines,
  maxLines,
  foldable = false,
  footer,
  panel = false,
  className,
}: {
  code: string;
  lang?: string;
  title?: string;
  lines?: string;
  /** Longer than this, the block is cut with a button that shows the rest. */
  maxLines?: number;
  /** A button in the header that folds the block to the header. */
  foldable?: boolean;
  /** A row under the code, inside the same card. */
  footer?: ReactNode;
  /** A card with the code on a panel, as the examples show it. */
  panel?: boolean;
  className?: string;
}) {
  return (
    <Code
      code={code}
      language={lang}
      filename={title}
      // `false` puts the actions in the corner; `undefined` is the default header with the file name.
      header={title === undefined ? false : undefined}
      highlightLines={lines ? lines.split(",").map(Number) : undefined}
      maxLines={maxLines}
      foldable={foldable}
      footer={footer}
      variant={panel ? "panel" : "soft"}
      className={cn("my-5", className)}
    />
  );
}
