// SPDX-License-Identifier: Apache-2.0

// An exemption is a line carrying this marker followed by a reason. The shipped tree must have none.
export const EXEMPTION_MARKER = "ok-allow-physical:";

const CLASS_PATTERNS = [
  /^-?(left|right)-/,
  /^-?(ml|mr|pl|pr)-/,
  /^text-(left|right)$/,
  /^rounded-(l|r|tl|tr|bl|br)(-|$)/,
  /^border-(l|r)(-|$)/,
  /^-?scroll-(ml|mr|pl|pr)-/,
  /^(float|clear)-(left|right)$/,
];

const CSS_PATTERNS = [
  /(^|[;{\s])(left|right)\s*:/,
  /(^|[;{\s])(margin|padding|scroll-margin|scroll-padding)-(left|right)\s*:/,
  /(^|[;{\s])border-(left|right)(-[a-z-]+)?\s*:/,
  /(^|[;{\s])border-(top|bottom)-(left|right)-radius\s*:/,
  /(^|[;{\s])(text-align|float|clear)\s*:\s*(left|right)\b/,
];

export type Finding = { line: number; text: string };

function classTokens(line: string): string[] {
  return line
    .split(/[\s"'`{}(),;<>=]+/)
    .map((token) => token.replace(/^.*:/, "").replace(/^!|!$/g, ""))
    .filter(Boolean);
}

export function findPhysical(source: string, filename: string): Finding[] {
  const isCss = filename.endsWith(".css");
  const findings: Finding[] = [];
  source.split("\n").forEach((text, index) => {
    if (text.includes(EXEMPTION_MARKER)) return;
    const hit = isCss
      ? CSS_PATTERNS.some((pattern) => pattern.test(text))
      : classTokens(text).some((token) => CLASS_PATTERNS.some((pattern) => pattern.test(token)));
    if (hit) findings.push({ line: index + 1, text: text.trim() });
  });
  return findings;
}

export function countExemptions(source: string): number {
  return source.split(EXEMPTION_MARKER).length - 1;
}
