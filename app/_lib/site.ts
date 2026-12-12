// SPDX-License-Identifier: Apache-2.0
// The one place for the site's base URL and its public identity. The Markdown twins, llms.txt,
// JSON-LD, hreflang, the sitemap and robots.txt all read it, so none of them repeats a fact.

export const SITE_URL = "https://ui.omqkhafi.dev";
export const SITE_NAME = "OKUI";
export const SITE_DESCRIPTION =
  "A shadcn registry of finished components on UI SDK, with motion, themes and full RTL built in, installed as source with nothing on npm.";

export const GITHUB_ORG_URL = "https://github.com/omqkhafi";
export const REPO_URL = `${GITHUB_ORG_URL}/okui`;
export const REPO_BRANCH = "main";

/** Public profiles of the organization. Only what is certain; add anything else here by hand. */
export const SAME_AS: readonly string[] = [GITHUB_ORG_URL, REPO_URL];

/** The registry, as a project writes it under `registries` in components.json. */
export const REGISTRY_NAME = "@okui";
export const REGISTRY_URL_TEMPLATE = `${SITE_URL}/r/{name}.json`;
export const REGISTRY_INDEX_URL = `${SITE_URL}/r/registry.json`;
export const SHADCN_RUN = "bunx --bun shadcn@latest";
export const INSTALL_COMMAND = `${SHADCN_RUN} add`;

/** The install token of a registry item: `@okui/button`. */
export const installToken = (item: string) => `${REGISTRY_NAME}/${item}`;

/** An absolute URL on the site, from a path that starts with a slash. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}
