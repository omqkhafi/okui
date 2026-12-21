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
  // a11y 266, field 96, separator 13, shape 8, estedad 6, tag-input 26, line-chart (not yet timed), area-chart (not yet timed), bar-chart (not yet timed), pie-chart (not yet timed), radar-chart (not yet timed), sankey-chart (not yet timed), create 17, icons, icons-page (not yet timed), aeo (request API only, no browser; not yet timed), table (not yet timed)
  {
    id: "a11y-field",
    label: "a11y, field, aeo",
    dev: "off",
    specs: [
      "a11y",
      "aeo",
      "colors",
      "create",
      "field",
      "separator",
      "shape",
      "estedad",
      "icons",
      "icons-page",
      "tag-input",
      "line-chart",
      "area-chart",
      "bar-chart",
      "pie-chart",
      "slider",
      "radar-chart",
      "sankey-chart",
      "table",
    ],
  },
  // radial-chart, ring-chart (not yet timed)
  {
    id: "polar-charts",
    label: "radial-chart, ring-chart",
    dev: "off",
    specs: ["radial-chart", "ring-chart"],
  },
  { id: "funnel-chart", label: "funnel-chart", dev: "off", specs: ["funnel-chart"] },
  // heatmap-chart (not yet timed)
  { id: "heatmap-chart", label: "heatmap-chart", dev: "off", specs: ["heatmap-chart"] },
  // choropleth-chart (not yet timed)
  { id: "choropleth-chart", label: "choropleth-chart", dev: "off", specs: ["choropleth-chart"] },
  // sunburst-chart (not yet timed)
  { id: "sunburst-chart", label: "sunburst-chart", dev: "off", specs: ["sunburst-chart"] },
  // geometry (not yet timed; Chromium only, a lab page read in eight views), bare-fields (not yet
  // timed; Chromium only, three tests for each of 24 fields on one lab page)
  {
    id: "geometry",
    label: "geometry, bare-fields",
    dev: "off",
    specs: ["geometry", "bare-fields"],
  },
  // chart-utilities (not yet timed)
  { id: "chart-utilities", label: "chart-utilities", dev: "off", specs: ["chart-utilities"] },
  // gantt-chart (not yet timed)
  { id: "gantt-chart", label: "gantt-chart", dev: "off", specs: ["gantt-chart"] },
  // gauge-chart (not yet timed)
  { id: "gauge-chart", label: "gauge-chart", dev: "off", specs: ["gauge-chart"] },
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
