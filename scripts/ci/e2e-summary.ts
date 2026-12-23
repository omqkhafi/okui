// SPDX-License-Identifier: Apache-2.0
// The job summary of one e2e group, from Playwright's JSON report: the counts, the wall time, and the tests and
// summed test time of each spec file (retries included). A Bun script because the Playwright image has no `jq`.
//
//   bun scripts/ci/e2e-summary.ts <label> <report.json>
import { appendFileSync } from "node:fs";

type Suite = { file?: string; suites?: Suite[]; specs?: { tests: Test[] }[] };
type Test = { results: { duration: number }[] };
export type Report = {
  stats: {
    expected: number;
    skipped: number;
    unexpected: number;
    flaky: number;
    duration: number;
  };
  suites: Suite[];
};

const testsOf = (suite: Suite): Test[] => [
  ...(suite.specs ?? []).flatMap((spec) => spec.tests),
  ...(suite.suites ?? []).flatMap(testsOf),
];

const seconds = (ms: number) => Math.floor(ms / 1000);

export function summary(label: string, { stats, suites }: Report): string {
  const rows = suites.map((suite) => {
    const tests = testsOf(suite);
    const time = tests.flatMap((test) => test.results).reduce((sum, r) => sum + r.duration, 0);
    return `| ${suite.file} | ${tests.length} | ${seconds(time)} |`;
  });
  return [
    `### e2e (${label})`,
    `passed ${stats.expected}, skipped ${stats.skipped}, failed ${stats.unexpected}, flaky ${stats.flaky}, Playwright wall time ${seconds(stats.duration)} s`,
    "",
    "| Spec file | Tests | Summed test time (s) |",
    "| --- | ---: | ---: |",
    ...rows,
    "",
  ].join("\n");
}

if (import.meta.main) {
  const [label, file] = process.argv.slice(2);
  const text = summary(label!, (await Bun.file(file!).json()) as Report);
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
}
