// SPDX-License-Identifier: Apache-2.0
// The data of the CI plan. `scripts/ci/plan.ts` turns a list of changed files into specs, axe pages and
// hosts from it, the workflow runs what it is given as matrices, and `tests/unit/ci-groups.test.ts` and
// `tests/unit/ci-plan.test.ts` check it against what is on disk. Nothing here runs anything.

export type E2eGroup = {
  /** Artifact and results name. */
  id: string;
  /** The job name, by content. */
  label: string;
  /** `on` starts the dev web server (port 3100); required exactly when a spec in the group uses that port. */
  dev: "on" | "off";
  /** Run as this many jobs, each with Playwright `--shard=i/N`; absent means one job. */
  shards?: number;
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
 * The jobs of the full run (nightly, by hand, before a release, and for a framework dependency). A pull
 * request does not use them: it packs the specs it picked into jobs by `SPEC_SECONDS`.
 *
 * Every tests/e2e/*.e2e.ts is in exactly one group, or it never runs. A group aims at no more than about five
 * minutes of test time on 2 workers; one spec that is slower than that is sharded. The comments give summed
 * test seconds over both browsers from a CI run (51359416647 unless named). "No CI time" means the spec has
 * only been in a job that was cancelled at its limit (run 51274732296). No assertion compares one spec with
 * another, so any split is valid.
 */
export const E2E_GROUPS: readonly E2eGroup[] = [
  // a11y: the test step of the 8 shards took 171, 275, 311, 310, 168, 249, 251 and 315 s (run 51365169628)
  { id: "a11y", label: "a11y", dev: "off", shards: 8, specs: ["a11y"] },
  // line-chart, area-chart, bar-chart: test step 404 s, 70 tests with five retried (run 51365169628)
  {
    id: "xy-charts",
    label: "line-chart, area-chart, bar-chart",
    dev: "off",
    specs: ["line-chart", "area-chart", "bar-chart"],
  },
  // pie-chart, radar-chart, sankey-chart: test step 161 s, 63 tests (run 51365169628)
  {
    id: "pie-radar-sankey-charts",
    label: "pie-chart, radar-chart, sankey-chart",
    dev: "off",
    specs: ["pie-chart", "radar-chart", "sankey-chart"],
  },
  // field 99, aeo 4 (when it had 255 tests; 1735 now), separator 13, shape 8, estedad 9 (run 48992751052),
  // tag-input 26 (run 48237729100); slider, table: no CI time (12 tests each)
  {
    id: "field-aeo",
    label: "field, aeo, table",
    dev: "off",
    specs: ["field", "aeo", "separator", "shape", "estedad", "tag-input", "slider", "table"],
  },
  // create 17 (run 48237729100, fewer tests then); colors, icons, icons-page: no CI time (40 tests)
  {
    id: "colors-create-icons",
    label: "colors, create, icons",
    dev: "off",
    specs: ["colors", "create", "icons", "icons-page"],
  },
  // radial-chart 81, ring-chart 35, choropleth-chart 110
  {
    id: "polar-choropleth-charts",
    label: "radial-chart, ring-chart, choropleth-chart",
    dev: "off",
    specs: ["radial-chart", "ring-chart", "choropleth-chart"],
  },
  // funnel-chart 61 (run 51340767829), gauge-chart 44, sunburst-chart 74
  {
    id: "funnel-gauge-sunburst-charts",
    label: "funnel-chart, gauge-chart, sunburst-chart",
    dev: "off",
    specs: ["funnel-chart", "gauge-chart", "sunburst-chart"],
  },
  // chart-utilities 169, gantt-chart 155
  {
    id: "chart-utilities-gantt",
    label: "chart-utilities, gantt-chart",
    dev: "off",
    specs: ["chart-utilities", "gantt-chart"],
  },
  // heatmap-chart 527 (358 s wall with the build)
  { id: "heatmap-chart", label: "heatmap-chart", dev: "off", specs: ["heatmap-chart"] },
  // geometry 295, bare-fields 103; geometry's beforeAll hooks are not in the sum (472 s wall, 760 s in run
  // 51274732296), so the two are sharded
  {
    id: "geometry",
    label: "geometry, bare-fields",
    dev: "off",
    shards: 2,
    specs: ["geometry", "bare-fields"],
  },
  // tooltip 321
  { id: "tooltip", label: "tooltip", dev: "on", specs: ["tooltip"] },
  // badge 109, avatar 94, loader 62, badge-animated 53, skeleton 25
  {
    id: "avatar-badge",
    label: "avatar, badge, loader",
    dev: "on",
    specs: ["avatar", "badge", "badge-animated", "loader", "skeleton"],
  },
  // button 501
  { id: "button", label: "button", dev: "on", specs: ["button"] },
  // site 167, input 132 (240 and 200 in run 51274732296)
  { id: "input-site", label: "input, site", dev: "on", specs: ["input", "site"] },
  // switch-toggle 123, choice 70, card 37
  {
    id: "switch-toggle-choice",
    label: "switch-toggle, choice, card",
    dev: "on",
    specs: ["switch-toggle", "choice", "card"],
  },
];

/**
 * Every host and probe of `tests/hosts/lib/hosts.ts` is in exactly one group. No assertion compares one host
 * with another, so any split is valid. The last group is `fresh-src`, the three alias probes and two init hosts.
 */
export const HOSTS_GROUPS: readonly HostsGroup[] = [
  { label: "shadcn-base, shadcn-base-src", hosts: ["shadcn-base", "shadcn-base-src"] },
  { label: "shadcn-ui-sdk, shadcn-ui-sdk-src", hosts: ["shadcn-ui-sdk", "shadcn-ui-sdk-src"] },
  { label: "shadcn-radix, fresh, init-shadcn", hosts: ["shadcn-radix", "fresh", "init-shadcn"] },
  {
    label: "fresh-src, alias, init",
    hosts: ["fresh-src", "alias-tilde", "alias-elsewhere", "alias-none", "init-fresh", "init-src"],
  },
];

/** The spec file of a spec name. */
export const specFile = (spec: string) => `tests/e2e/${spec}.e2e.ts`;

/**
 * The specs that test each component: its own (`button` -> `button`), or the specs that exist to test it
 * (`switch` -> `switch-toggle`, a chart part -> its chart's spec, the table family -> `table`). A component
 * with none has an empty list. A change to a component runs these specs, and axe on the component's docs
 * pages (both languages, both themes), and nothing else. Components that use it are not planned: the full
 * run catches a break there. A component with no entry fails `tests/unit/ci-plan.test.ts`, and so does one
 * with a spec of its own name that is not mapped to it, and one with neither a spec nor a docs page.
 */
export const COMPONENT_SPECS: Readonly<Record<string, readonly string[]>> = {
  accordion: [],
  activity: [],
  "agent-status": [],
  alert: [],
  "announcement-bar": [],
  "area-chart": ["area-chart"],
  "async-table": ["table"],
  attachment: [],
  avatar: ["avatar"],
  badge: ["badge"],
  "badge-animated": ["badge-animated"],
  "bar-chart": ["bar-chart"],
  beam: [],
  breadcrumb: [],
  bubble: [],
  button: ["button"],
  calendar: [],
  card: ["card"],
  carousel: [],
  chart: ["chart-utilities"],
  "chart-annotations": ["chart-utilities"],
  "chart-background": ["chart-utilities"],
  "chart-band": ["chart-utilities"],
  "chart-brush": ["chart-utilities"],
  "chart-crosshair": ["chart-utilities"],
  "chart-dither": ["chart-utilities"],
  "chart-glass": ["chart-utilities"],
  "chart-legend": ["chart-utilities"],
  "chart-particle-line": ["line-chart"],
  "chart-patterns": ["chart-utilities"],
  "chart-profit-loss": ["line-chart"],
  "chart-projection": ["chart-utilities"],
  "chart-reference": ["chart-utilities"],
  "chart-selection": ["line-chart", "area-chart"],
  "chart-trend": ["chart-utilities"],
  checkbox: ["choice"],
  "choropleth-chart": ["choropleth-chart"],
  "choropleth-chart-camera": ["choropleth-chart"],
  "choropleth-chart-context": ["choropleth-chart"],
  "choropleth-chart-controls": ["choropleth-chart"],
  "choropleth-chart-dot-grid": ["choropleth-chart"],
  "choropleth-chart-feature": ["choropleth-chart"],
  "choropleth-chart-layers": ["choropleth-chart"],
  "choropleth-chart-marker": ["choropleth-chart"],
  "choropleth-chart-tooltip": ["choropleth-chart"],
  citation: [],
  code: [],
  "code-command": [],
  "code-input": [],
  collapsible: [],
  "color-picker": ["bare-fields"],
  command: [],
  "confirm-button": [],
  confirmation: [],
  context: [],
  countdown: [],
  "countdown-animated": [],
  "data-grid": ["table"],
  "data-table": ["table"],
  "date-input": ["bare-fields"],
  "date-picker": ["bare-fields"],
  dialog: ["geometry"],
  "diff-review": [],
  "doubt-button": [],
  drawer: ["geometry"],
  "editable-table": ["table"],
  "empty-state": [],
  "email-input": ["input"],
  "input-expand": ["bare-fields"],
  "search-items": ["input"],
  field: ["field"],
  "field-triggers": ["bare-fields"],
  "file-dropzone": [],
  float: [],
  "float-button": [],
  "funnel-chart": ["funnel-chart"],
  "gantt-chart": ["gantt-chart"],
  "gantt-chart-axis": ["gantt-chart"],
  "gantt-chart-bars": ["gantt-chart"],
  "gantt-chart-connect": ["gantt-chart"],
  "gantt-chart-context": ["gantt-chart"],
  "gantt-chart-dependencies": ["gantt-chart"],
  "gantt-chart-fill": ["gantt-chart"],
  "gantt-chart-labels": ["gantt-chart"],
  "gantt-chart-overlays": ["gantt-chart"],
  "gantt-chart-tooltip": ["gantt-chart"],
  "gauge-chart": ["gauge-chart"],
  "heatmap-chart": ["heatmap-chart"],
  "heatmap-chart-context": ["heatmap-chart"],
  "heatmap-chart-days": ["heatmap-chart"],
  "heatmap-chart-legend": ["heatmap-chart"],
  "heatmap-chart-tooltip": ["heatmap-chart"],
  "hold-button": [],
  icon: ["icons"],
  "image-cropper": [],
  "inline-edit": ["bare-fields"],
  input: ["input"],
  "input-context": ["input"],
  "input-control": ["input"],
  "input-group": ["input"],
  "input-suggest": ["input"],
  kbd: [],
  label: [],
  "line-chart": ["line-chart"],
  loader: ["loader"],
  markdown: [],
  marker: [],
  marquee: [],
  "matrix-chart": [],
  "mention-input": ["bare-fields"],
  menu: [],
  "context-menu": [],
  message: [],
  "message-scroller": [],
  meter: [],
  "model-picker": [],
  "morph-select": [],
  "number-input": ["bare-fields"],
  pagination: [],
  "password-field": ["bare-fields"],
  "phone-input": ["bare-fields"],
  "pie-chart": ["pie-chart"],
  plan: [],
  "polar-stat": ["ring-chart", "radial-chart", "gauge-chart"],
  popover: ["geometry"],
  "prompt-input": [],
  question: [],
  "radar-chart": ["radar-chart"],
  "radial-chart": ["radial-chart"],
  radio: ["choice"],
  rating: [],
  reasoning: [],
  resizable: [],
  "reveal-button": [],
  "rich-text-editor": ["bare-fields"],
  "ring-chart": ["ring-chart"],
  "sankey-chart": ["sankey-chart"],
  "scroll-area": [],
  "search-input": ["input"],
  "scrub-input": ["bare-fields"],
  segmented: [],
  select: ["bare-fields"],
  separator: ["separator"],
  "signature-pad": [],
  skeleton: ["skeleton"],
  "skeleton-region": [],
  "slide-button": [],
  slider: ["slider"],
  "slider-strip": ["slider"],
  "slider-styles": ["slider"],
  "slot-picker": [],
  "split-button": [],
  spreadsheet: ["table"],
  "stack-trace": [],
  suggestions: [],
  "sunburst-chart": ["sunburst-chart"],
  "swap-button": [],
  switch: ["switch-toggle"],
  table: ["table"],
  "table-tools": ["table"],
  "tag-input": ["tag-input"],
  terminal: [],
  textarea: ["input"],
  timeline: [],
  toast: ["geometry"],
  toggle: ["switch-toggle"],
  tool: [],
  toolbar: [],
  tooltip: ["tooltip"],
  trace: [],
  tree: [],
  "tree-table": ["table"],
  "trigger-menu": [],
  "undo-toast": ["geometry"],
  "url-input": ["input"],
  voice: [],
  "voice-note": [],
  waterfall: [],
  wave: [],
};

/**
 * Which specs open each lab page (`app/lab/<page>`), including the routes a page serves to its fixtures. A
 * change under `app/lab/<page>/` runs these specs. A page with no entry runs the smoke set.
 */
export const LAB_SPECS: Readonly<Record<string, readonly string[]>> = {
  "avatar-image": ["avatar"],
  "bare-fields": ["bare-fields"],
  avatars: ["avatar"],
  badges: ["badge", "badge-animated"],
  "badges-animated": ["badge-animated"],
  "button-review": ["button"],
  "button-text": ["button"],
  cards: ["card"],
  choice: ["choice"],
  field: ["field"],
  geometry: ["geometry"],
  harness: ["button"],
  icons: ["icons"],
  inputs: ["input"],
  loading: ["loader", "skeleton"],
  separators: ["separator"],
  shapes: ["shape"],
  table: ["table"],
  "tag-inputs": ["tag-input"],
  text: ["estedad"],
  toggles: ["switch-toggle"],
  tooltip: ["tooltip"],
  "tooltip-warning": ["tooltip"],
};

/**
 * Summed test seconds of each spec over its browsers, retries included: the mean of the CI runs 51399515974
 * and 51446589729. The planner packs the specs a pull request needs into jobs by these. `a11y` is not here:
 * it is planned page by page (`PAGE_SECONDS`), or whole in its own sharded group. Refresh a number from the
 * job summaries when a spec's time changes much; a spec with no number fails `tests/unit/ci-groups.test.ts`.
 */
export const SPEC_SECONDS: Readonly<Record<string, number>> = {
  aeo: 74,
  "area-chart": 87,
  avatar: 64,
  badge: 66,
  "badge-animated": 46,
  "bar-chart": 127,
  "bare-fields": 101,
  button: 581,
  card: 52,
  "chart-utilities": 202,
  choice: 95,
  "choropleth-chart": 125,
  colors: 26,
  create: 92,
  estedad: 6,
  field: 105,
  "funnel-chart": 79,
  "gantt-chart": 157,
  "gauge-chart": 53,
  geometry: 296,
  "heatmap-chart": 410,
  icons: 2,
  "icons-page": 20,
  input: 170,
  "line-chart": 196,
  loader: 40,
  "pie-chart": 57,
  "radar-chart": 75,
  "radial-chart": 76,
  "ring-chart": 35,
  "sankey-chart": 52,
  separator: 17,
  shape: 9,
  site: 202,
  skeleton: 24,
  slider: 43,
  "sunburst-chart": 87,
  "switch-toggle": 155,
  table: 17,
  "tag-input": 16,
  tooltip: 279,
};

/** Summed seconds of the four axe tests of one docs page (two languages, two themes); the slow pages. */
export const PAGE_SECONDS: Readonly<Record<string, number>> = {
  "/docs/components/heatmap-chart": 150,
  "/docs/components/line-chart": 105,
  "/docs/components/bar-chart": 55,
  "/docs/components/area-chart": 52,
  "/docs/components/select": 46,
  "/docs/components/radial-chart": 42,
  "/docs/components/slider": 40,
};
export const DEFAULT_PAGE_SECONDS = 14;

/** The most summed test seconds a job of a pull request holds: about five minutes on 2 workers. */
export const JOB_SECONDS = 600;

/**
 * A lib or hook file that more components than this import is shared by the library, and runs the smoke set
 * instead of their specs. The counts fall into two clumps: 9 or fewer (one family: the input, gantt and
 * table cores) and 11 or more (search, inset, then the chart, motion, control and message files).
 */
export const WIDE_USE = 10;

/**
 * What runs when a change reaches too far to name its specs: a shared lib or hook, a style, the CI itself,
 * a build or test config. One spec per family that has one (actions `button`, forms `input`, layout `card`,
 * overlays `tooltip`, feedback `badge`, data `table`, charts `line-chart`), `geometry` (boxes and text of
 * every control), and axe on the home page and one page for each family with no spec of its own (pickers,
 * navigation, dialogs, AI chat, AI agents). The nightly run and the run before a release cover the rest.
 */
export const SMOKE: { specs: readonly string[]; pages: readonly string[] } = {
  specs: ["button", "input", "card", "tooltip", "badge", "table", "line-chart", "geometry"],
  pages: [
    "/",
    "/docs/components/date-picker",
    "/docs/components/menu",
    "/docs/components/dialog",
    "/docs/components/message",
    "/docs/components/tool",
  ],
};
