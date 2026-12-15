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
  // looks (not yet timed)
  { id: "looks", label: "looks", dev: "off", specs: ["looks"] },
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
 * Which specs open a page that shows each component, directly or through another component or lab page (a
 * lab page is `app/lab/<page>`; a spec opens it by URL). A change to `registry/okui/components/<name>.tsx`
 * runs the groups of these specs, plus the groups of `ALWAYS_SPECS`. `"all"` runs every group: use it for a
 * component nearly every page shows. A component with no entry fails `tests/unit/ci-plan.test.ts`, and an
 * entry that misses a spec that opens a page with the component fails it too.
 */
export const COMPONENT_SPECS: Readonly<Record<string, readonly string[] | "all">> = {
  "async-table": ["table"],
  "data-grid": ["table"],
  "data-table": ["table"],
  "editable-table": ["table"],
  spreadsheet: ["table"],
  table: ["table"],
  "table-tools": ["table"],
  "tree-table": ["table"],
  accordion: ["a11y"],
  alert: ["a11y", "looks"],
  "announcement-bar": ["a11y"],
  "area-chart": ["chart-utilities", "area-chart", "site"],
  avatar: ["avatar", "card", "shape", "create", "tooltip", "loader", "input", "site", "looks"],
  badge: [
    "badge",
    "badge-animated",
    "estedad",
    "shape",
    "colors",
    "create",
    "tooltip",
    "loader",
    "site",
    "looks",
  ],
  "badge-animated": [
    "badge",
    "badge-animated",
    "estedad",
    "shape",
    "colors",
    "create",
    "tooltip",
    "loader",
    "site",
    "looks",
  ],
  "bar-chart": ["chart-utilities", "bar-chart"],
  breadcrumb: ["sunburst-chart", "site"],
  // Button and Icon are on nearly every lab page and on the site itself.
  button: "all",
  calendar: ["site", "looks"],
  card: [
    "card",
    "loader",
    "shape",
    "skeleton",
    "choropleth-chart",
    "sankey-chart",
    "pie-chart",
    "create",
    "gauge-chart",
    "tooltip",
    "line-chart",
    "input",
    "heatmap-chart",
    "funnel-chart",
    "sunburst-chart",
    "radar-chart",
    "site",
    "gantt-chart",
    "radial-chart",
    "bar-chart",
    "looks",
  ],
  carousel: ["a11y"],
  chart: [
    "choropleth-chart",
    "chart-utilities",
    "area-chart",
    "line-chart",
    "slider",
    "site",
    "gantt-chart",
    "bar-chart",
  ],
  "chart-annotations": ["chart-utilities", "area-chart", "line-chart", "site"],
  "chart-background": [
    "choropleth-chart",
    "chart-utilities",
    "area-chart",
    "line-chart",
    "site",
    "bar-chart",
  ],
  "chart-band": ["chart-utilities", "line-chart"],
  "chart-brush": ["chart-utilities", "area-chart", "line-chart", "site"],
  "chart-crosshair": ["chart-utilities"],
  "chart-dither": [
    "choropleth-chart",
    "sankey-chart",
    "chart-utilities",
    "pie-chart",
    "ring-chart",
    "gauge-chart",
    "heatmap-chart",
    "funnel-chart",
    "sunburst-chart",
    "site",
    "radial-chart",
  ],
  "chart-glass": [
    "choropleth-chart",
    "chart-utilities",
    "area-chart",
    "line-chart",
    "slider",
    "site",
    "gantt-chart",
    "bar-chart",
  ],
  "chart-legend": [
    "chart-utilities",
    "pie-chart",
    "ring-chart",
    "funnel-chart",
    "sunburst-chart",
    "site",
    "gantt-chart",
    "bar-chart",
  ],
  "chart-particle-line": ["line-chart"],
  "chart-patterns": [
    "choropleth-chart",
    "sankey-chart",
    "chart-utilities",
    "pie-chart",
    "gauge-chart",
    "area-chart",
    "line-chart",
    "heatmap-chart",
    "funnel-chart",
    "sunburst-chart",
    "site",
    "gantt-chart",
    "radial-chart",
    "bar-chart",
  ],
  "chart-profit-loss": ["line-chart"],
  "chart-projection": ["chart-utilities", "area-chart", "line-chart", "site"],
  "chart-reference": ["chart-utilities", "area-chart", "line-chart", "site"],
  "chart-selection": ["area-chart", "line-chart", "site"],
  "chart-trend": ["chart-utilities", "area-chart", "line-chart", "site"],
  checkbox: ["card", "choice", "shape", "colors", "create", "input", "site", "looks"],
  "choropleth-chart": ["choropleth-chart"],
  "choropleth-chart-camera": ["choropleth-chart"],
  "choropleth-chart-context": ["choropleth-chart"],
  "choropleth-chart-controls": ["choropleth-chart"],
  "choropleth-chart-dot-grid": ["choropleth-chart"],
  "choropleth-chart-feature": ["choropleth-chart"],
  "choropleth-chart-layers": ["choropleth-chart"],
  "choropleth-chart-marker": ["choropleth-chart"],
  "choropleth-chart-tooltip": ["choropleth-chart"],
  "code-input": ["create", "input", "site", "looks"],
  collapsible: ["a11y"],
  "color-picker": ["a11y", "icons-page"],
  command: ["a11y", "looks"],
  "confirm-button": ["create", "site"],
  countdown: ["a11y"],
  "countdown-animated": ["a11y"],
  "date-input": ["create", "input", "site", "looks"],
  "date-picker": ["site", "looks"],
  dialog: ["a11y", "looks"],
  drawer: ["a11y", "icons-page"],
  "empty-state": ["create"],
  "expanding-search": ["a11y", "looks"],
  field: ["card", "choice", "field", "switch-toggle", "create", "input", "slider", "site"],
  "file-dropzone": ["a11y", "looks"],
  float: ["a11y"],
  "float-button": ["a11y"],
  "split-button": ["a11y"],
  "hold-button": ["a11y"],
  "slide-button": ["a11y"],
  "doubt-button": ["a11y"],
  "reveal-button": ["a11y"],
  "swap-button": ["a11y"],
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
  icon: "all",
  "image-cropper": ["a11y"],
  "inline-edit": ["a11y"],
  input: [
    "estedad",
    "field",
    "input",
    "shape",
    "button",
    "colors",
    "create",
    "tooltip",
    "loader",
    "site",
    "icons-page",
    "looks",
  ],
  kbd: ["a11y", "looks"],
  label: [
    "card",
    "choice",
    "field",
    "input",
    "switch-toggle",
    "colors",
    "create",
    "line-chart",
    "slider",
    "site",
  ],
  "line-chart": ["chart-utilities", "area-chart", "line-chart", "slider", "site"],
  loader: [
    "loader",
    "skeleton",
    "field",
    "tag-input",
    "button",
    "colors",
    "create",
    "area-chart",
    "tooltip",
    "input",
    "site",
    "shape",
    "estedad",
    "looks",
  ],
  marquee: ["a11y"],
  beam: ["a11y"],
  wave: ["a11y"],
  "matrix-chart": ["a11y"],
  "mention-input": ["a11y", "looks"],
  menu: ["colors", "create", "sunburst-chart", "site", "icons-page", "looks"],
  meter: ["a11y", "looks"],
  "morph-select": ["a11y"],
  "number-input": ["create", "input", "site"],
  pagination: ["create"],
  "password-input": ["create", "input", "site"],
  "phone-input": ["create", "input", "site", "looks"],
  "pie-chart": ["chart-utilities", "pie-chart"],
  "polar-stat": ["chart-utilities", "ring-chart", "gauge-chart", "radial-chart"],
  popover: ["create", "icons-page", "looks"],
  "radar-chart": ["radar-chart"],
  "radial-chart": ["radial-chart"],
  radio: ["choice", "create", "site", "card", "looks"],
  rating: ["a11y"],
  resizable: ["a11y"],
  "rich-text-editor": ["a11y"],
  "ring-chart": ["chart-utilities", "ring-chart"],
  "sankey-chart": ["sankey-chart"],
  "scroll-area": ["a11y"],
  "scrub-input": ["a11y"],
  segmented: [
    "chart-utilities",
    "colors",
    "create",
    "line-chart",
    "site",
    "gantt-chart",
    "icons-page",
    "looks",
  ],
  select: ["colors", "create", "area-chart", "site", "icons-page", "looks"],
  separator: ["separator", "create", "tooltip", "loader", "site", "looks"],
  "signature-pad": ["a11y"],
  skeleton: ["loader", "shape", "skeleton", "looks"],
  "skeleton-region": ["a11y"],
  slider: ["colors", "create", "slider", "icons-page"],
  "slider-strip": ["colors", "create", "slider", "icons-page"],
  "slider-styles": ["colors", "create", "slider", "icons-page"],
  "slot-picker": ["a11y"],
  "sunburst-chart": ["sunburst-chart", "site"],
  switch: ["switch-toggle", "colors", "create", "line-chart", "input", "site", "looks"],
  "tag-input": ["tag-input", "looks"],
  textarea: ["field", "input", "create", "tooltip", "site", "looks"],
  timeline: ["a11y"],
  toast: ["create"],
  toggle: ["estedad", "switch-toggle", "colors", "create", "heatmap-chart", "looks"],
  toolbar: ["colors", "create", "looks", "site"],
  tooltip: [
    "tooltip",
    "chart-utilities",
    "button",
    "colors",
    "create",
    "sunburst-chart",
    "site",
    "looks",
  ],
  tree: ["a11y"],
  "trigger-menu": ["a11y", "looks"],
  "undo-toast": ["a11y"],
  code: ["a11y", "icons-page"],
  "code-command": ["a11y", "icons-page"],
  trace: ["a11y"],
  markdown: ["a11y"],
  message: ["a11y"],
  "message-scroller": ["a11y"],
  "prompt-input": ["a11y"],
  attachment: ["a11y"],
  reasoning: ["a11y"],
  tool: ["a11y"],
  confirmation: ["a11y"],
  plan: ["a11y"],
  terminal: ["a11y"],
  "stack-trace": ["a11y"],
  context: ["a11y"],
  citation: ["a11y"],
  suggestions: ["a11y"],
  "model-picker": ["a11y"],
  marker: ["a11y"],
  question: ["a11y"],
  waterfall: ["a11y"],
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
  "button-review": ["button"],
  "button-text": ["button"],
  cards: ["card"],
  choice: ["choice"],
  field: ["field"],
  harness: ["button"],
  icons: ["icons"],
  inputs: ["input"],
  loading: ["loader", "skeleton"],
  looks: ["looks"],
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
 * The specs that run with every narrowed e2e plan: `a11y` checks every docs page, which shows every component,
 * and `site` is the site's own behavior.
 */
export const ALWAYS_SPECS: readonly string[] = ["a11y", "site"];
