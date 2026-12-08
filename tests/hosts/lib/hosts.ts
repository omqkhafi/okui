// SPDX-License-Identifier: Apache-2.0
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { run, type RunResult } from "./run";
import type { ServedRegistry } from "./registry";

// Tool versions are `latest` on purpose: the harness exists to catch upstream drift. Pin through env.
const CREATE_NEXT_APP = process.env.OKUI_HOSTS_CREATE_NEXT_APP ?? "create-next-app@latest";
const SHADCN = process.env.OKUI_HOSTS_SHADCN ?? "shadcn@latest";

// `base` is the shadcn default base (Base UI). A host with no `base` is a plain Next app that only had `shadcn init`.
export type HostDef = {
  name: string;
  src: boolean;
  base?: "base" | "radix" | "ui-sdk";
  stock: string[];
  // Probes change where `@/` points. They check the install only, not the full pipeline.
  alias?: { kind: "tilde" } | { kind: "elsewhere" } | { kind: "none" };
};

const STOCK = ["card", "input", "dialog", "dropdown-menu", "select"];

export const HOSTS: HostDef[] = [
  { name: "fresh", src: false, stock: [] },
  { name: "fresh-src", src: true, stock: [] },
  { name: "shadcn-base", src: false, base: "base", stock: STOCK },
  { name: "shadcn-base-src", src: true, base: "base", stock: STOCK },
  { name: "shadcn-ui-sdk", src: false, base: "ui-sdk", stock: STOCK },
  { name: "shadcn-ui-sdk-src", src: true, base: "ui-sdk", stock: STOCK },
  { name: "shadcn-radix", src: false, base: "radix", stock: STOCK },
];

export const PROBES: HostDef[] = [
  { name: "alias-tilde", src: false, stock: [], alias: { kind: "tilde" } },
  { name: "alias-elsewhere", src: false, stock: [], alias: { kind: "elsewhere" } },
  { name: "alias-none", src: false, stock: [], alias: { kind: "none" } },
];

export const ITEMS = [
  "foundation",
  "icon",
  "feedback",
  "button",
  "label",
  "input",
  "textarea",
] as const;

export type Host = {
  def: HostDef;
  dir: string;
  log: string;
  // "src/" for hosts that use a src directory, else "".
  src: string;
  // Import prefix of the host's alias, e.g. "@/".
  alias: string;
};

function host(def: HostDef, root: string): Host {
  const alias = def.alias?.kind === "tilde" ? "~/" : "@/";
  return {
    def,
    dir: join(root, def.name),
    log: join(root, `${def.name}.log`),
    src: def.src ? "src/" : "",
    alias,
  };
}

// Plain `create-next-app`, then `shadcn init`, then stock components: what a user would do by hand.
export async function createHost(def: HostDef, root: string): Promise<Host> {
  const h = host(def, root);
  await rm(h.dir, { recursive: true, force: true });
  await rm(h.log, { force: true });
  await mkdir(root, { recursive: true });
  await run(
    [
      "bunx",
      "--bun",
      CREATE_NEXT_APP,
      def.name,
      "--ts",
      "--tailwind",
      "--app",
      "--no-eslint",
      "--use-bun",
      "--yes",
      "--disable-git",
      "--import-alias",
      `${h.alias}*`,
      ...(def.src ? ["--src-dir"] : []),
    ],
    { cwd: root, log: h.log },
  );
  if (def.alias?.kind === "elsewhere") {
    const path = join(h.dir, "tsconfig.json");
    const text = await readFile(path, "utf8");
    await writeFile(path, text.replace(`"@/*": ["./*"]`, `"@/*": ["./app/*"]`));
  }
  if (def.alias?.kind === "none") {
    const path = join(h.dir, "tsconfig.json");
    await writeFile(
      path,
      (await readFile(path, "utf8")).replace(/"paths": \{[^}]*\}/, `"paths": {}`),
    );
  }
  return h;
}

export function shadcn(
  h: Host,
  args: string[],
  opts: { allowFail?: boolean } = {},
): Promise<RunResult> {
  return run(["bunx", "--bun", SHADCN, ...args], { cwd: h.dir, log: h.log, ...opts });
}

export async function initShadcn(h: Host, opts: { allowFail?: boolean } = {}): Promise<RunResult> {
  const base = h.def.base ? ["-b", h.def.base] : [];
  const result = await shadcn(h, ["init", "-d", "-y", "--no-monorepo", ...base], opts);
  if (result.code === 0 && h.def.stock.length > 0) await shadcn(h, ["add", ...h.def.stock, "-y"]);
  return result;
}

// What the docs ask a user to do once: point `@okui` at the registry.
export async function addRegistry(h: Host, registry: ServedRegistry): Promise<void> {
  const path = join(h.dir, "components.json");
  const config = JSON.parse(await readFile(path, "utf8"));
  config.registries = { ...config.registries, "@okui": registry.template };
  await writeFile(path, `${JSON.stringify(config, null, 2)}\n`);
}

// One helper installs an item: the same `shadcn add <url>` a user runs, one invocation per item.
export function install(
  h: Host,
  registry: ServedRegistry,
  item: string,
  opts: { allowFail?: boolean } = {},
) {
  return shadcn(h, ["add", registry.itemUrl(item), "-y"], opts);
}

// The host's own `build` script, forced onto the Bun runtime. `.next` goes first: Tailwind scans
// every non-ignored file in the host, and a host without .git would feed the last build's output back in.
export async function build(h: Host): Promise<RunResult> {
  await rm(join(h.dir, ".next"), { recursive: true, force: true });
  return run(["bun", "--bun", "run", "build"], { cwd: h.dir, log: h.log });
}

export function typecheck(h: Host): Promise<RunResult> {
  return run(["bunx", "--bun", "tsc", "--noEmit", "--incremental", "false"], {
    cwd: h.dir,
    log: h.log,
    allowFail: true,
  });
}

// A page that uses the installed code, so Tailwind compiles the utilities and the host's typecheck
// and build exercise Icon, the messages hook, the feedback seam, Button, ButtonGroup, Label, Input, Input Group and Textarea.
export async function writeProbePage(h: Host): Promise<string> {
  const rel = `${h.src}app/okui-probe/page.tsx`;
  const source = `"use client";

import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup, ButtonGroupSeparator } from "${h.alias}components/okui/button";
import { Icon } from "${h.alias}components/okui/icon";
import {
  Input,
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "${h.alias}components/okui/input";
import { Label } from "${h.alias}components/okui/label";
import { Textarea } from "${h.alias}components/okui/textarea";
import { useMessages } from "${h.alias}hooks/okui/use-messages";
import { FeedbackProvider, useFeedback } from "${h.alias}lib/okui/feedback";
import { EASE_OUT } from "${h.alias}lib/okui/motion";

const handlers = {};

function Probe() {
  const messages = useMessages("ar");
  const emit = useFeedback();
  return (
    <div data-ease={EASE_OUT.join(",")}>
      <button
        type="button"
        className="ok-press ok-focus-ring ok-hover ok-text"
        onClick={() => emit("press", { source: "pointer" })}
      >
        <Icon icon={ArrowLeft01Icon} aria-label={messages.done} />
      </button>
      <ButtonGroup aria-label="Probe actions">
        <Button variant="outline" ripple onClick={() => new Promise<void>((done) => done())}>
          <Icon icon={ArrowLeft01Icon} data-icon="inline-start" />
          Back
        </Button>
        <ButtonGroupSeparator />
        <Button loadingText="Saving" successText="Saved" onClick={async () => undefined}>
          Save
        </Button>
        <Button size="icon" variant="destructive" aria-label="Remove" />
        <Button render={<a href="/" />} variant="link">
          Home
        </Button>
      </ButtonGroup>
      <form>
        <Label htmlFor="probe-email" required>
          Email
        </Label>
        <Input id="probe-email" name="email" type="email" required />
        <InputGroup size="sm">
          <InputGroupInput aria-label="Search" type="search" defaultValue="a" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>kg</InputGroupText>
          </InputGroupAddon>
          <InputClear />
        </InputGroup>
        <Textarea aria-label="Notes" />
        <Input aria-label="Phone" type="tel" />
      </form>
    </div>
  );
}

export default function Page() {
  return (
    <FeedbackProvider handlers={handlers}>
      <Probe />
    </FeedbackProvider>
  );
}
`;
  await mkdir(join(h.dir, rel, ".."), { recursive: true });
  await writeFile(join(h.dir, rel), source);
  return rel;
}
