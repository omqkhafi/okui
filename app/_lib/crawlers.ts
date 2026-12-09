// SPDX-License-Identifier: Apache-2.0
// The crawlers robots.txt names. One list: add or remove a user agent here and nothing else.
// Search crawlers, then the crawlers and fetchers of AI products. Each entry is the exact
// user-agent token its operator documents.
export const CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "Applebot",
  "DuckAssistBot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
] as const;

/** What every listed crawler may fetch: the docs in both languages, the registry, and the plain-text files. */
export const ALLOW = ["/en", "/ar", "/r", "/llms.txt", "/llms-full.txt", "/*.txt$", "/*.md$"];

/** What none may fetch: the lab review pages, which are tooling, not docs. */
export const DISALLOW = ["/lab/"];
