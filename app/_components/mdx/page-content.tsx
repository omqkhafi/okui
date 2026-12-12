// SPDX-License-Identifier: Apache-2.0
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import { VFile } from "vfile";

import type { Page } from "../../_lib/content";
import { renderPlugins } from "../../_lib/mdx";
import { mdxComponents } from "./components";

// Compiles a page's MDX on the server and renders it. The same plugin list as the outline and the
// Markdown export, plus the one that highlights code. No MDX code reaches the browser.
export async function PageContent({
  page,
  extra,
}: {
  page: Page;
  /** Components only this page draws, which win over the shared ones. */
  extra?: Record<string, unknown>;
}) {
  const file = new VFile({ path: page.file, value: page.body });
  const { default: Content } = await evaluate(file, {
    ...runtime,
    remarkPlugins: renderPlugins(page.template) as never,
  });
  return <Content components={{ ...mdxComponents(page), ...extra } as never} />;
}
