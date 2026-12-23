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
 * Every tests/e2e/*.e2e.ts is in exactly one group, or it never runs. A group aims at no more than about five
 * minutes of test time on 2 workers; one spec that is slower than that is sharded. The comments give summed
 * test seconds over both browsers from a CI run (51359416647 unless named). "No CI time" means the spec has
 * only been in a job that was cancelled at its limit (run 51274732296). No assertion compares one spec with
 * another, so any split is valid.
 */
export const E2E_GROUPS: readonly E2eGroup[] = [
  // a11y: no CI time for the 704 tests it has now. Shards 1 to 4 of 8 took 164, 212, 278 and 251 s wall on a
  // 2 worker container (PR #100); shards 5 to 8 were not measured.
  { id: "a11y", label: "a11y", dev: "off", shards: 8, specs: ["a11y"] },
  // line-chart, area-chart, bar-chart: no CI time (70 tests)
  {
    id: "xy-charts",
    label: "line-chart, area-chart, bar-chart",
    dev: "off",
    specs: ["line-chart", "area-chart", "bar-chart"],
  },
  // pie-chart, radar-chart, sankey-chart: no CI time (63 tests)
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
 * (`switch` -> `switch-toggle`, a chart part -> its chart's spec, the table family -> `table`). A change to
 * `registry/okui/components/<name>.tsx` runs the groups of these specs and nothing else. A component with
 * no spec of its own keeps `a11y`, its only coverage. Components that use it are not planned: the full run
 * on push to main and the nightly run catch a break there. A component with no entry fails
 * `tests/unit/ci-plan.test.ts`, and so does a component with a spec of its own name that is not mapped to it.
 */
export const COMPONENT_SPECS: Readonly<Record<string, readonly string[]>> = {
  accordion: ["a11y"],
  activity: ["a11y"],
  "agent-status": ["a11y"],
  alert: ["a11y"],
  "announcement-bar": ["a11y"],
  "area-chart": ["area-chart"],
  "async-table": ["table"],
  attachment: ["a11y"],
  avatar: ["avatar"],
  badge: ["badge"],
  "badge-animated": ["badge-animated"],
  "bar-chart": ["bar-chart"],
  beam: ["a11y"],
  breadcrumb: ["a11y"],
  bubble: ["a11y"],
  button: ["button"],
  calendar: ["a11y"],
  card: ["card"],
  carousel: ["a11y"],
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
  citation: ["a11y"],
  code: ["a11y"],
  "code-command": ["a11y"],
  "code-input": ["a11y"],
  collapsible: ["a11y"],
  "color-picker": ["a11y", "bare-fields"],
  command: ["a11y"],
  "confirm-button": ["a11y"],
  confirmation: ["a11y"],
  context: ["a11y"],
  countdown: ["a11y"],
  "countdown-animated": ["a11y"],
  "data-grid": ["table"],
  "data-table": ["table"],
  "date-input": ["a11y", "bare-fields"],
  "date-picker": ["a11y", "bare-fields"],
  dialog: ["a11y", "geometry"],
  "diff-review": ["a11y"],
  "doubt-button": ["a11y"],
  drawer: ["a11y", "geometry"],
  "editable-table": ["table"],
  "empty-state": ["a11y"],
  "email-input": ["input"],
  "input-expand": ["a11y", "bare-fields"],
  "search-items": ["input"],
  field: ["field"],
  "field-triggers": ["a11y", "bare-fields"],
  "file-dropzone": ["a11y"],
  float: ["a11y"],
  "float-button": ["a11y"],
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
  "hold-button": ["a11y"],
  icon: ["icons"],
  "image-cropper": ["a11y"],
  "inline-edit": ["a11y", "bare-fields"],
  input: ["input"],
  "input-context": ["input"],
  "input-control": ["input"],
  "input-group": ["input"],
  "input-suggest": ["input"],
  kbd: ["a11y"],
  label: ["a11y"],
  "line-chart": ["line-chart"],
  loader: ["loader"],
  markdown: ["a11y"],
  marker: ["a11y"],
  marquee: ["a11y"],
  "matrix-chart": ["a11y"],
  "mention-input": ["a11y", "bare-fields"],
  menu: ["a11y"],
  "context-menu": ["a11y"],
  message: ["a11y"],
  "message-scroller": ["a11y"],
  meter: ["a11y"],
  "model-picker": ["a11y"],
  "morph-select": ["a11y"],
  "number-input": ["a11y", "bare-fields"],
  pagination: ["a11y"],
  "password-field": ["a11y", "bare-fields"],
  "phone-input": ["a11y", "bare-fields"],
  "pie-chart": ["pie-chart"],
  plan: ["a11y"],
  "polar-stat": ["ring-chart", "radial-chart", "gauge-chart"],
  popover: ["a11y", "geometry"],
  "prompt-input": ["a11y"],
  question: ["a11y"],
  "radar-chart": ["radar-chart"],
  "radial-chart": ["radial-chart"],
  radio: ["choice"],
  rating: ["a11y"],
  reasoning: ["a11y"],
  resizable: ["a11y"],
  "reveal-button": ["a11y"],
  "rich-text-editor": ["a11y", "bare-fields"],
  "ring-chart": ["ring-chart"],
  "sankey-chart": ["sankey-chart"],
  "scroll-area": ["a11y"],
  "search-input": ["input"],
  "scrub-input": ["a11y", "bare-fields"],
  segmented: ["a11y"],
  select: ["a11y", "bare-fields"],
  separator: ["separator"],
  "signature-pad": ["a11y"],
  skeleton: ["skeleton"],
  "skeleton-region": ["a11y"],
  "slide-button": ["a11y"],
  slider: ["slider"],
  "slider-strip": ["slider"],
  "slider-styles": ["slider"],
  "slot-picker": ["a11y"],
  "split-button": ["a11y"],
  spreadsheet: ["table"],
  "stack-trace": ["a11y"],
  suggestions: ["a11y"],
  "sunburst-chart": ["sunburst-chart"],
  "swap-button": ["a11y"],
  switch: ["switch-toggle"],
  table: ["table"],
  "table-tools": ["table"],
  "tag-input": ["tag-input"],
  terminal: ["a11y"],
  textarea: ["input"],
  timeline: ["a11y"],
  toast: ["a11y", "geometry"],
  toggle: ["switch-toggle"],
  tool: ["a11y"],
  toolbar: ["a11y"],
  tooltip: ["tooltip"],
  trace: ["a11y"],
  tree: ["a11y"],
  "tree-table": ["table"],
  "trigger-menu": ["a11y"],
  "undo-toast": ["a11y", "geometry"],
  "url-input": ["input"],
  voice: ["a11y"],
  "voice-note": ["a11y"],
  waterfall: ["a11y"],
  wave: ["a11y"],
};

/**
 * Which specs open each lab page (`app/lab/<page>`), including the routes a page serves to its fixtures. A
 * change under `app/lab/<page>/` runs the groups of these specs, plus the groups of `ALWAYS_SPECS`. A page
 * with no entry runs every group.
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
 * The specs that run with every narrowed lab-page plan (a component plan does not add them): `a11y` checks
 * every docs page, which shows every component, and `site` is the site's own behavior.
 */
export const ALWAYS_SPECS: readonly string[] = ["a11y", "site"];
