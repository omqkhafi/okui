// SPDX-License-Identifier: Apache-2.0
// The commit a production deploy may publish, and the check that it went live
// (.github/workflows/deploy-site.yml).
//
//   bun scripts/deploy-ref.ts            writes sha, tag and version to GITHUB_OUTPUT
//   bun scripts/deploy-ref.ts --confirm  waits for the production home page to show DEPLOY_VERSION
import { appendFileSync } from "node:fs";

import { SITE_URL } from "../app/_lib/site";
import { isReleaseVersion } from "./release";

/** Twelve minutes: how long the server may take, after a deploy is asked for, to show the version. */
export const CONFIRM_BUDGET_MS = 12 * 60 * 1000;
const CONFIRM_EVERY_MS = 20_000;

/** Why `tag` may not deploy a commit whose `package.json` says `version`, or `null`. */
export function deployProblem(tag: string, version: string): string | null {
  if (!isReleaseVersion(version))
    return `Refusing to deploy ${version}: only a release version (X.Y.Z) goes to production.`;
  if (tag !== `v${version}`)
    return `Refusing to deploy ${tag || "(no tag)"}: package.json at that commit is ${version}, so the tag is v${version}.`;
  return null;
}

/** The home hero writes this attribute (app/_components/home/home-hero.tsx). */
export function pageShowsVersion(html: string, version: string): boolean {
  return html.includes(`data-okui-version="${version}"`);
}

export async function confirmDeployed(
  version: string,
  io: {
    fetchPage: () => Promise<string>;
    sleep: (ms: number) => Promise<void>;
    now: () => number;
  },
): Promise<void> {
  const end = io.now() + CONFIRM_BUDGET_MS;
  let last = "";
  for (;;) {
    try {
      if (pageShowsVersion(await io.fetchPage(), version)) return;
      last = "the page shows another version";
    } catch (error) {
      last = error instanceof Error ? error.message : String(error);
    }
    if (io.now() + CONFIRM_EVERY_MS > end) break;
    await io.sleep(CONFIRM_EVERY_MS);
  }
  throw new Error(`Production did not show ${version} within 12 minutes: ${last}.`);
}

function git(...args: string[]): string {
  const run = Bun.spawnSync(["git", ...args]);
  if (run.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${run.stderr.toString().trim()}`);
  return run.stdout.toString().trim();
}

const versionAt = (commit: string) =>
  (JSON.parse(git("show", `${commit}:package.json`)) as { version: string }).version;

/**
 * A manual run passes the tag. A run after Release passes that run's commit (`headSha`), and the tag
 * is the one for the version there: Release runs on main, so it has no tag ref of its own.
 */
function resolve(): void {
  const headSha = process.env.DEPLOY_HEAD_SHA ?? "";
  const tag =
    process.env.DEPLOY_EVENT === "workflow_run"
      ? `v${versionAt(headSha)}`
      : (process.env.DEPLOY_TAG ?? "").trim();
  if (!tag.startsWith("v")) throw new Error("Pass a tag v<version>, for example v0.1.0.");

  const sha = git("rev-parse", "--verify", "--end-of-options", `refs/tags/${tag}^{commit}`);
  if (headSha && sha !== headSha)
    throw new Error(`Tag ${tag} points at ${sha}, but the Release run was ${headSha}.`);

  const version = versionAt(sha);
  const problem = deployProblem(tag, version);
  if (problem) throw new Error(problem);

  const output = process.env.GITHUB_OUTPUT;
  if (output) appendFileSync(output, `sha=${sha}\ntag=${tag}\nversion=${version}\n`);
  console.log(`${tag} at ${sha}`);
}

async function confirm(): Promise<void> {
  const version = process.env.DEPLOY_VERSION ?? "";
  if (!isReleaseVersion(version)) throw new Error("DEPLOY_VERSION is unset.");
  const url = `${SITE_URL}/en`;
  await confirmDeployed(version, {
    fetchPage: async () => {
      const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`GET ${url} returned ${response.status}`);
      return response.text();
    },
    sleep: (ms) => Bun.sleep(ms),
    now: Date.now,
  });
  console.log(`${url} shows ${version}.`);
}

if (import.meta.main) {
  if (process.argv.includes("--confirm")) await confirm();
  else resolve();
}
