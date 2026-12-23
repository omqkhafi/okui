// SPDX-License-Identifier: Apache-2.0
// The checks and release notes of .github/workflows/release.yml.
//
//   RELEASE_VERSION=X.Y.Z bun scripts/release.ts check   refuses the release, or passes (needs GH_TOKEN)
//   RELEASE_VERSION=X.Y.Z bun scripts/release.ts notes   prints the GitHub Release body
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { localePath } from "../app/_lib/locale";
import { SITE_URL } from "../app/_lib/site";

const root = join(import.meta.dir, "..");

/** X.Y.Z only. A prerelease or build suffix is refused for now. */
const RELEASE_VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function isReleaseVersion(version: string): boolean {
  return RELEASE_VERSION.test(version);
}

/** Why the input cannot be released from this `package.json`, or `null`. */
export function versionProblem(input: string, packageVersion: string): string | null {
  if (!isReleaseVersion(input)) return `"${input}" is not a release version (X.Y.Z).`;
  if (input !== packageVersion)
    return `package.json at this commit is ${packageVersion}, not ${input}.`;
  return null;
}

/** The body under `## <version>` in a changelog, up to the next `## `. `null` when missing or empty. */
export function changelogEntry(mdx: string, version: string): string | null {
  const heading = new RegExp(`^## ${version.replaceAll(".", "\\.")}(\\s|$)`);
  const body: string[] = [];
  let inside = false;
  let fenced = false;
  for (const line of mdx.split(/\r?\n/)) {
    if (!fenced && line.startsWith("## ")) {
      if (inside) break;
      inside = heading.test(line);
      continue;
    }
    if (line.startsWith("```")) fenced = !fenced;
    if (inside) body.push(line);
  }
  return body.join("\n").trim() || null;
}

/** A changelog entry as GitHub Markdown: no MDX comments, and links that work outside the site. */
export function releaseNotes(entry: string): string {
  return entry
    .replace(/[ \t]*\{\/\*.*?\*\/\}/g, "")
    .replace(/\]\((#|\/)([^)]*)\)/g, (_, start: string, rest: string) => {
      if (start === "#") return `](${SITE_URL}/en/docs/changelog#${rest})`;
      const path = `/${rest}`;
      // A file such as /llms.txt has no locale; a page does.
      const isFile = /\.[a-z0-9]+$/i.test(path.split("#")[0]!);
      return `](${SITE_URL}${isFile ? path : localePath("en", path)})`;
    });
}

export type CiRun = { status: string; conclusion: string | null; run_number: number };

/** Why the CI runs of the commit do not allow a release, or `null`. The newest run decides. */
export function ciProblem(runs: readonly CiRun[]): string | null {
  const newest = runs.toSorted((a, b) => b.run_number - a.run_number)[0];
  if (!newest) return "CI has no push run on main for this commit.";
  if (newest.status !== "completed")
    return "CI is still running on this commit. Release after it is green.";
  if (newest.conclusion !== "success")
    return `CI on this commit ended with ${newest.conclusion}. Fix it or re-run the failed jobs.`;
  return null;
}

const read = (path: string) => readFileSync(join(root, path), "utf8");

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is unset.`);
  return value;
}

async function check(version: string): Promise<void> {
  if (env("GITHUB_REF") !== "refs/heads/main")
    throw new Error("A release runs from main. Choose the main branch and run it again.");

  const { version: packageVersion } = JSON.parse(read("package.json")) as { version: string };
  const problem = versionProblem(version, packageVersion);
  if (problem) throw new Error(problem);

  for (const locale of ["en", "ar"]) {
    const path = `content/${locale}/docs/changelog.mdx`;
    if (!changelogEntry(read(path), version))
      throw new Error(`${path} has no entry under "## ${version}".`);
  }

  const tag = Bun.spawnSync(["git", "ls-remote", "--tags", "origin", `refs/tags/v${version}`]);
  if (tag.exitCode !== 0) throw new Error(`git ls-remote failed: ${tag.stderr.toString()}`);
  if (tag.stdout.toString().trim()) throw new Error(`Tag v${version} already exists.`);

  const query = `head_sha=${env("GITHUB_SHA")}&branch=main&event=push`;
  const url = `${env("GITHUB_API_URL")}/repos/${env("GITHUB_REPOSITORY")}/actions/workflows/ci.yml/runs?${query}`;
  const response = await fetch(url, {
    headers: { authorization: `Bearer ${env("GH_TOKEN")}`, accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`Reading the CI runs returned ${response.status}.`);
  const { workflow_runs } = (await response.json()) as { workflow_runs: CiRun[] };
  const ci = ciProblem(workflow_runs);
  if (ci) throw new Error(ci);

  console.log(`v${version} can be released from ${env("GITHUB_SHA")}.`);
}

if (import.meta.main) {
  const command = process.argv[2];
  const version = env("RELEASE_VERSION");
  if (command === "check") {
    await check(version);
  } else if (command === "notes") {
    const entry = changelogEntry(read("content/en/docs/changelog.mdx"), version);
    if (!entry) throw new Error(`The changelog has no entry for ${version}.`);
    console.log(releaseNotes(entry));
  } else {
    throw new Error("Usage: bun scripts/release.ts check|notes");
  }
}
