// SPDX-License-Identifier: Apache-2.0
import { appendFile } from "node:fs/promises";

export type RunResult = { code: number; output: string };

// The one place a child process is started. Everything is appended to `log`; a non-zero exit
// throws with the tail of the output unless `allowFail` is set (used for expected refusals).
export async function run(
  cmd: string[],
  opts: { cwd: string; log: string; allowFail?: boolean },
): Promise<RunResult> {
  const noProxy = [process.env.NO_PROXY, "127.0.0.1,localhost"].filter(Boolean).join(",");
  const proc = Bun.spawn(cmd, {
    cwd: opts.cwd,
    stdout: "pipe",
    stderr: "pipe",
    env: {
      ...process.env,
      CI: "1",
      NO_COLOR: "1",
      FORCE_COLOR: "0",
      NEXT_TELEMETRY_DISABLED: "1",
      NO_PROXY: noProxy,
      no_proxy: noProxy,
    },
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  const output = `${stdout}${stderr}`;
  await appendFile(opts.log, `$ ${cmd.join(" ")}\n${output}\n[exit ${code}]\n\n`);
  if (code !== 0 && !opts.allowFail) {
    const tail = output.trim().split("\n").slice(-40).join("\n");
    throw new Error(`${cmd.join(" ")} exited ${code} in ${opts.cwd}\n${tail}`);
  }
  return { code, output };
}
