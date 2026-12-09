// SPDX-License-Identifier: Apache-2.0
// The one place that says how CI is split. `scripts/ci/plan.ts` turns a list of changed files into groups
// from this data, the workflow runs the groups it is given as matrices, and `tests/unit/ci-groups.test.ts`
// and `tests/unit/ci-plan.test.ts` check it against what is on disk. Nothing here runs anything.

export type E2eGroup = {
  /** Artifact and results name. */
  id: string;
  /** The job name, by content. */
  label: string;
  /** `on` starts the dev web server (port 3100); required exactly when a spec in the group uses that port. */
  dev: "on" | "off";
  /** Spec names: `button` is `tests/e2e/button.e2e.ts`. */
  specs: readonly string[];
};

export type HostsGroup = {
  /** The job name, by content. */
  label: string;
  /** Names from `HOSTS` and `PROBES` in `tests/hosts/lib/hosts.ts`, run through `OKUI_HOSTS_ONLY`. */
  hosts: readonly string[];
};

/**
 * Every tests/e2e/*.e2e.ts is in exactly one group, or it never runs. Groups are balanced by summed test time
 * over both browsers, from run 48237729100 (seconds in the comments); no assertion compares one spec with
 * another, so any split is valid.
 */
export const E2E_GROUPS: readonly E2eGroup[] = [
  // a11y 266, field 96, separator 13, shape 8, estedad 6, aeo (request API only, no browser; not yet timed)
  {
    id: "a11y-field",
    label: "a11y, field, aeo",
    dev: "off",
    specs: ["a11y", "aeo", "field", "separator", "shape", "estedad"],
  },
  // tooltip 251, avatar 74, badge 47, loader 35
  {
    id: "tooltip-avatar",
    label: "tooltip, avatar",
    dev: "on",
    specs: ["tooltip", "avatar", "badge", "loader"],
  },
  // button 325, badge-animated 41, skeleton 25
  {
    id: "button-badge-animated",
    label: "button, badge-animated",
    dev: "on",
    specs: ["button", "badge-animated", "skeleton"],
  },
  // switch-toggle 133, input 105, choice 90, card 46, site 18
  {
    id: "switch-toggle-input",
    label: "switch-toggle, input",
    dev: "on",
    specs: ["switch-toggle", "input", "choice", "card", "site"],
  },
];

/**
 * Every host and probe of `tests/hosts/lib/hosts.ts` is in exactly one group. No assertion compares one host
 * with another, so any split is valid. The last group is `fresh-src` and the three alias probes.
 */
export const HOSTS_GROUPS: readonly HostsGroup[] = [
  { label: "shadcn-base, shadcn-base-src", hosts: ["shadcn-base", "shadcn-base-src"] },
  { label: "shadcn-ui-sdk, shadcn-ui-sdk-src", hosts: ["shadcn-ui-sdk", "shadcn-ui-sdk-src"] },
  { label: "shadcn-radix, fresh", hosts: ["shadcn-radix", "fresh"] },
  {
    label: "fresh-src, alias",
    hosts: ["fresh-src", "alias-tilde", "alias-elsewhere", "alias-none"],
  },
];

/** The spec file of a spec name. */
export const specFile = (spec: string) => `tests/e2e/${spec}.e2e.ts`;

/**
 * Which specs open a page that shows each component, directly or through another component or lab page (a
 * lab page is `app/lab/<page>`; a spec opens it by URL). A change to `registry/okui/components/<name>.tsx`
 * runs the groups of these specs, plus the groups of `ALWAYS_SPECS`. `"all"` runs every group: use it for a
 * component nearly every page shows. A component with no entry fails `tests/unit/ci-plan.test.ts`, and an
 * entry that misses a spec that opens a page with the component fails it too.
 */
export const COMPONENT_SPECS: Readonly<Record<string, readonly string[] | "all">> = {
  avatar: ["avatar", "card", "shape"],
  badge: ["badge", "badge-animated", "estedad", "shape"],
  "badge-animated": ["badge", "badge-animated", "estedad", "shape"],
  // Button and Icon are on nearly every lab page and on the site itself.
  button: "all",
  card: ["card", "loader", "shape", "skeleton"],
  checkbox: ["card", "choice", "shape"],
  field: ["card", "choice", "field", "switch-toggle"],
  icon: "all",
  input: ["estedad", "field", "input", "shape"],
  label: ["card", "choice", "field", "input", "switch-toggle"],
  loader: ["loader", "skeleton"],
  "radio-group": ["card", "choice"],
  separator: ["separator"],
  skeleton: ["loader", "shape", "skeleton"],
  switch: ["switch-toggle"],
  textarea: ["field", "input"],
  toggle: ["estedad", "switch-toggle"],
  tooltip: ["tooltip"],
};

/**
 * Which specs open each lab page (`app/lab/<page>`), including the routes a page serves to its fixtures. A
 * change under `app/lab/<page>/` runs the groups of these specs, plus the groups of `ALWAYS_SPECS`. A page
 * with no entry runs every group.
 */
export const LAB_SPECS: Readonly<Record<string, readonly string[]>> = {
  "avatar-image": ["avatar"],
  avatars: ["avatar"],
  badges: ["badge", "badge-animated"],
  "badges-animated": ["badge-animated"],
  "button-text": ["button"],
  cards: ["card"],
  choice: ["choice"],
  field: ["field"],
  harness: ["button"],
  inputs: ["input"],
  loading: ["loader", "skeleton"],
  separators: ["separator"],
  shapes: ["shape"],
  text: ["estedad"],
  toggles: ["switch-toggle"],
  tooltip: ["tooltip"],
  "tooltip-warning": ["tooltip"],
};

/**
 * The specs that run with every narrowed e2e plan: `a11y` checks every docs page, which shows every component,
 * and `site` is the site's own behavior.
 */
export const ALWAYS_SPECS: readonly string[] = ["a11y", "site"];
