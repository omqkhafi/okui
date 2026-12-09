// SPDX-License-Identifier: Apache-2.0
// What the unit tests and the request-level Playwright spec both check about the AEO files.
import { SITE_URL } from "../../app/_lib/site";

// Libraries the brief forbids naming in anything generated. Radix and Base UI are not here on
// purpose: the corrections page has to say that OKUI is built on UI SDK and not on them.
export const FORBIDDEN_NAMES = [
  "Material UI",
  "MUI",
  "Ant Design",
  "Chakra",
  "Mantine",
  "Headless UI",
  "React Aria",
  "Ark UI",
  "Park UI",
  "daisyUI",
  "HeroUI",
  "NextUI",
  "Bootstrap",
  "Fluent UI",
  "Untitled UI",
  "Origin UI",
  "Flowbite",
  "PrimeReact",
  "Semantic UI",
];

/** The forbidden names a text contains, as whole words and ignoring case. */
export function forbiddenIn(text: string): string[] {
  return FORBIDDEN_NAMES.filter((name) =>
    new RegExp(`(^|[^\\w])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\w])`, "i").test(
      text,
    ),
  );
}

const LINK_LINE = new RegExp(
  `^- \\[[^\\]]+\\]\\(${SITE_URL.replace(/[.]/g, "\\.")}/[^)\\s]+\\): \\S.*$`,
);

/**
 * Problems with a file that must follow the llms.txt format: an H1, a one-line summary, notes
 * without headings, then H2 sections that hold `- [Title](url): description` lines.
 */
export function checkLlmsFormat(text: string): string[] {
  const problems: string[] = [];
  const lines = text.split("\n");
  if (!/^# \S/.test(lines[0] ?? "")) problems.push("the first line is not an H1");
  if (lines.filter((line) => /^# /.test(line)).length !== 1)
    problems.push("there is not exactly one H1");
  const summary = lines.slice(1).find((line) => line.trim() !== "");
  if (!summary?.startsWith("> ")) problems.push("the H1 is not followed by a `> summary` line");
  if (lines.some((line) => /^>/.test(line) && line !== summary))
    problems.push("more than one blockquote line");

  let inFence = false;
  let section: string | undefined;
  let sections = 0;
  for (const line of lines) {
    if (line.startsWith("```")) {
      inFence = !inFence;
      if (section) problems.push(`a code fence inside the section "${section}"`);
      continue;
    }
    if (inFence) continue;
    if (/^#{3,6} /.test(line)) problems.push(`a heading below H2: ${line}`);
    if (/^## /.test(line)) {
      section = line.slice(3);
      sections++;
      continue;
    }
    if (section && line.trim() !== "" && !LINK_LINE.test(line)) {
      problems.push(`"${section}" has a line that is not \`- [Title](url): description\`: ${line}`);
    }
  }
  if (inFence) problems.push("a code fence is never closed");
  if (sections === 0) problems.push("no H2 section");
  if (!text.includes("components/okui/"))
    problems.push("the install block does not say components install to components/okui/");
  if (!text.includes('"@okui": "https://ui.omqkhafi.dev/r/{name}.json"'))
    problems.push("the install block does not show the registry entry");
  return problems;
}

/** The URLs of the `- [Title](url)` lines of a file. */
export function llmsLinks(text: string): string[] {
  return [...text.matchAll(/^- \[[^\]]+\]\(([^)\s]+)\)/gm)].map((match) => match[1]!);
}
