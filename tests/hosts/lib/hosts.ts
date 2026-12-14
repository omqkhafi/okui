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

// Fresh Next apps that never ran `shadcn init`: `shadcn init --preset <OKUI item>` is the first and only
// setup, so it has to create components.json, the aliases' files, the CSS and the registry entry itself.
// A host with a `base` has already run `shadcn init`, so OKUI's init runs over a components.json, with `--force`.
export const INITS: HostDef[] = [
  { name: "init-fresh", src: false, stock: [] },
  { name: "init-src", src: true, stock: [] },
  { name: "init-shadcn", src: false, base: "radix", stock: [] },
];

export const ITEMS = [
  "foundation",
  "icon",
  "feedback",
  "button",
  "float",
  "float-button",
  "label",
  "field",
  "input",
  "textarea",
  "checkbox",
  "radio",
  "switch",
  "toggle",
  "confirm-button",
  "segmented",
  "toolbar",
  "calendar",
  "date-picker",
  "slot-picker",
  "heat",
  "matrix-chart",
  "chart-tokens",
  "chart-core",
  "chart",
  "chart-crosshair",
  "line-chart",
  "chart-selection",
  "chart-reference",
  "chart-band",
  "chart-trend",
  "chart-projection",
  "chart-annotations",
  "chart-brush",
  "chart-profit-loss",
  "chart-particle-line",
  "bar-chart-core",
  "bar-chart",
  "pie-chart-core",
  "pie-chart",
  "chart-legend",
  "radar-chart-core",
  "radar-chart",
  "polar-core",
  "polar-stat",
  "radial-chart-core",
  "radial-chart",
  "ring-chart",
  "gauge-chart-core",
  "gauge-chart",
  "sankey-chart-core",
  "sankey-chart",
  "funnel-chart-core",
  "funnel-chart",
  "heatmap-chart-core",
  "heatmap-chart",
  "choropleth-chart-core",
  "choropleth-chart",
  "sunburst-chart-core",
  "sunburst-chart",
  "gantt-chart-core",
  "gantt-chart",
  "chart-fills",
  "patterns",
  "dither",
  "background",
  "area-chart-core",
  "area-chart",
  "carousel",
  "pagination",
  "breadcrumb",
  "slider",
  "scrub-input",
  "meter",
  "countdown",
  "rating",
  "timeline",
  "scroll-area",
  "resizable",
  "color-picker",
  "image-cropper",
  "file-dropzone",
  "signature-pad",
  "select",
  "morph-select",
  "tag-input",
  "inline-edit",
  "rich-text-editor",
  "separator",
  "badge",
  "avatar",
  "card",
  "collapsible",
  "accordion",
  "tree",
  "waterfall",
  "skeleton",
  "loader",
  "tooltip",
  "popover",
  "menu",
  "dialog",
  "command",
  "expanding-search",
  "trigger-menu",
  "mention-input",
  "alert",
  "empty-state",
  "kbd",
  "toast",
  "undo-toast",
  "code-block",
  "announcement-bar",
  "marquee",
  "drawer",
  "table",
  "table-tools",
  "data-table",
  "data-grid",
  "tree-table",
  "async-table",
  "editable-table",
  "spreadsheet",
  "sounds",
] as const;

// Icon items are built from icons/source (scripts/icons-registry.ts): one that no component brings, a
// whole subcategory, and one the components have installed already, which must be left as it is.
export const ICON_ITEMS = ["icon-anchor", "icons-shapes", "icon-chevron-left"] as const;

// A page that draws what ICON_ITEMS installed, for the typecheck.
export async function writeIconProbe(h: Host): Promise<string> {
  const rel = `${h.src}app/okui-icons/page.tsx`;
  const source = `import { Icon } from "${h.alias}components/okui/icon";
import { AnchorIcon } from "${h.alias}lib/okui/icons/anchor";
import { PentagonIcon } from "${h.alias}lib/okui/icons/pentagon";

export default function Page() {
  return (
    <main>
      <Icon icon={AnchorIcon} />
      <Icon icon={PentagonIcon} />
    </main>
  );
}
`;
  await mkdir(join(h.dir, `${h.src}app/okui-icons`), { recursive: true });
  await writeFile(join(h.dir, rel), source);
  return rel;
}

// Field is installed before Input and Textarea, to show it needs neither and that they can be
// installed after it.
export const WITH_FIELD = ITEMS.slice(0, ITEMS.indexOf("input"));
export const AFTER_FIELD = ITEMS.slice(ITEMS.indexOf("input"));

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
      // `create-next-app@latest` may default to a src directory, so say which the host is.
      def.src ? "--src-dir" : "--no-src-dir",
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
  // `init -b ui-sdk` takes the newest UI SDK, and an OKUI item then sets the version OKUI pins. The
  // host starts on the pinned one, so what the CSS assertions measure is OKUI and not that change.
  if (result.code === 0 && h.def.base === "ui-sdk") await pinUiSdk(h);
  return result;
}

async function pinUiSdk(h: Host): Promise<void> {
  const own = await Bun.file(join(import.meta.dir, "../../../package.json")).json();
  const specs = ["@ui-sdk/core", "@ui-sdk/react"].map(
    (name) => `${name}@${own.dependencies[name]}`,
  );
  const added = await run(["bun", "add", "--exact", ...specs], {
    cwd: h.dir,
    log: h.log,
    allowFail: true,
  });
  if (added.code !== 0) throw new Error(`pinning UI SDK failed:\n${added.output}`);
}

// What the docs ask a user to do once: point `@okui` at the registry.
export async function addRegistry(h: Host, registry: ServedRegistry): Promise<void> {
  const path = join(h.dir, "components.json");
  const config = JSON.parse(await readFile(path, "utf8"));
  config.registries = { ...config.registries, "@okui": registry.template };
  await writeFile(path, `${JSON.stringify(config, null, 2)}\n`);
}

// What the docs ask a reader to run in a project with no components.json: `init` with an OKUI preset
// (a URL, because the CLI takes no bare code of ours). `force` is for a second run over the first.
export function initOkui(
  h: Host,
  presetUrl: string,
  opts: { force?: boolean; allowFail?: boolean } = {},
): Promise<RunResult> {
  const again = opts.force ? ["--force", "--no-reinstall"] : [];
  return shadcn(h, ["init", "--preset", presetUrl, "--no-monorepo", ...again], opts);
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
export async function writeProbePage(h: Host, stage: "field" | "full" = "full"): Promise<string> {
  const rel = `${h.src}app/okui-probe/page.tsx`;
  if (stage === "field") return writeFieldProbe(h, rel);
  const source = `"use client";

import { ChevronLeftIcon } from "${h.alias}lib/okui/icons/chevron-left";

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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldValidIndicator,
} from "${h.alias}components/okui/field";
import { Checkbox, CheckboxGroup } from "${h.alias}components/okui/checkbox";
import { Label } from "${h.alias}components/okui/label";
import { Radio, RadioItem } from "${h.alias}components/okui/radio";
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "${h.alias}components/okui/avatar";
import { Badge } from "${h.alias}components/okui/badge";
import { Float } from "${h.alias}components/okui/float";
import { FloatButton } from "${h.alias}components/okui/float-button";
import { Card, CardContent, CardHeader, CardTitle, cardTargetClass } from "${h.alias}components/okui/card";
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "${h.alias}components/okui/accordion";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "${h.alias}components/okui/collapsible";
import { Tree } from "${h.alias}components/okui/tree";
import { Waterfall } from "${h.alias}components/okui/waterfall";
import { AsyncTable } from "${h.alias}components/okui/async-table";
import { DataGrid } from "${h.alias}components/okui/data-grid";
import { DataTable } from "${h.alias}components/okui/data-table";
import { EditableTable } from "${h.alias}components/okui/editable-table";
import { Spreadsheet } from "${h.alias}components/okui/spreadsheet";
import { Table, TableBody, TableCell, TableRow } from "${h.alias}components/okui/table";
import { TreeTable } from "${h.alias}components/okui/tree-table";
import type { TableColumn } from "${h.alias}lib/okui/table-core";
import { Loader } from "${h.alias}components/okui/loader";
import { Skeleton, SkeletonText } from "${h.alias}components/okui/skeleton";
import { SkeletonRegion } from "${h.alias}components/okui/skeleton-region";
import { Separator } from "${h.alias}components/okui/separator";
import { Switch } from "${h.alias}components/okui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipShortcut, TooltipTrigger } from "${h.alias}components/okui/tooltip";
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "${h.alias}components/okui/popover";
import { Menu, MenuCheckboxItem, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger, Menubar } from "${h.alias}components/okui/menu";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "${h.alias}components/okui/command";
import { ExpandingSearch } from "${h.alias}components/okui/expanding-search";
import { TriggerMenu, TriggerMenuInput } from "${h.alias}components/okui/trigger-menu";
import { MentionInput } from "${h.alias}components/okui/mention-input";
import { Dialog, DialogAction, DialogCancel, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "${h.alias}components/okui/dialog";
import { Toaster, toast } from "${h.alias}components/okui/toast";
import { UndoToaster, undoToast } from "${h.alias}components/okui/undo-toast";
import { EmptyState } from "${h.alias}components/okui/empty-state";
import { MorphSelect } from "${h.alias}components/okui/morph-select";
import { TagInput } from "${h.alias}components/okui/tag-input";
import { ScrubInput } from "${h.alias}components/okui/scrub-input";
import { InlineEdit } from "${h.alias}components/okui/inline-edit";
import { RichTextEditor } from "${h.alias}components/okui/rich-text-editor";
import { AnnouncementBar } from "${h.alias}components/okui/announcement-bar";
import { Marquee } from "${h.alias}components/okui/marquee";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "${h.alias}components/okui/drawer";
import { Resizable, ResizableHandle, ResizablePanel } from "${h.alias}components/okui/resizable";
import { ImageCropper } from "${h.alias}components/okui/image-cropper";
import { FileDropzone } from "${h.alias}components/okui/file-dropzone";
import { SignaturePad } from "${h.alias}components/okui/signature-pad";
import { Textarea } from "${h.alias}components/okui/textarea";
import { Toggle, ToggleGroup, ToggleGroupItem } from "${h.alias}components/okui/toggle";
import { ConfirmButton } from "${h.alias}components/okui/confirm-button";
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggleGroup, ToolbarToggleItem } from "${h.alias}components/okui/toolbar";
import { useMessages } from "${h.alias}hooks/okui/use-messages";
import { FeedbackProvider, useFeedback } from "${h.alias}lib/okui/feedback";
import { EASE_OUT } from "${h.alias}lib/okui/motion";
import { SoundProvider } from "${h.alias}lib/okui/sound";
import { sounds } from "${h.alias}lib/okui/sounds";

const handlers = {};

type ProbeRow = { id: string; name: string; size: number };

const ROWS: ProbeRow[] = [{ id: "a", name: "a", size: 1 }];

const COLUMNS: TableColumn<ProbeRow>[] = [
  { id: "name", label: "Name", editable: true },
  { id: "size", label: "Size", type: "number" },
];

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
        <Icon icon={ChevronLeftIcon} aria-label={messages.done} />
      </button>
      <ButtonGroup aria-label="Probe actions">
        <Button variant="secondary" ripple onClick={() => new Promise<void>((done) => done())}>
          <Icon icon={ChevronLeftIcon} data-icon="inline-start" />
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
        <FieldGroup>
          <Field name="mail" orientation="responsive">
            <FieldLabel optional>Mail</FieldLabel>
            <InputGroup>
              <InputGroupInput type="email" required />
              <InputGroupAddon align="inline-end">
                <FieldValidIndicator />
              </InputGroupAddon>
            </InputGroup>
            <FieldDescription>Where we write to you</FieldDescription>
            <FieldError match="typeMismatch" />
          </Field>
          <Field name="about" invalid>
            <FieldLabel>About</FieldLabel>
            <Textarea />
            <FieldError errors={[{ message: "Too short" }]} />
          </Field>
        </FieldGroup>
        <FieldGroup>
          <Field name="terms" orientation="horizontal">
            <Checkbox required />
            <FieldLabel>Accept</FieldLabel>
            <FieldError match="valueMissing" />
          </Field>
          <Field name="topics">
            <CheckboxGroup defaultValue={["a"]} allValues={["a", "b"]} required>
              <Checkbox parent size="sm" aria-label="All" />
              <Checkbox value="a" aria-label="A" />
              <Checkbox value="b" size="lg" aria-label="B" disabled />
            </CheckboxGroup>
          </Field>
          <Field name="plan">
            <Radio defaultValue="free" size="lg" className="flex gap-6" required readOnly>
              <RadioItem value="free" aria-label="Free" />
              <RadioItem value="pro" size="sm" aria-label="Pro" />
            </Radio>
          </Field>
        </FieldGroup>
        <FieldGroup>
          <Field name="alerts" orientation="horizontal">
            <Switch defaultChecked required />
            <FieldLabel>Alerts</FieldLabel>
          </Field>
          <Field name="digest" orientation="horizontal">
            <Switch size="lg" readOnly />
            <FieldLabel>Digest</FieldLabel>
          </Field>
          <Switch size="sm" aria-label="Small" disabled />
        </FieldGroup>
      </form>
      <Toggle size="sm" aria-label="Pin" />
      <ConfirmButton label="Delete" prompt="Delete this?" variant="destructive" onConfirm={() => {}} />
      <Float anchor="container" aria-label="Float">
        <FloatButton aria-label="Add" />
      </Float>
      <ToggleGroup aria-label="Formatting" multiple spacing={0}>
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic" disabled>
          Italic
        </ToggleGroupItem>
      </ToggleGroup>
      <Toolbar aria-label="Editor">
        <ToolbarButton>Undo</ToolbarButton>
        <ToolbarSeparator />
        <ToolbarToggleGroup aria-label="Style" multiple>
          <ToolbarToggleItem value="bold">Bold</ToolbarToggleItem>
        </ToolbarToggleGroup>
      </Toolbar>
      <Toolbar aria-label="Actions" expandLabels defaultExpanded="Reply">
        <ToolbarButton label="Reply">
          <span aria-hidden>R</span>
        </ToolbarButton>
        <ToolbarButton label="Archive" doneLabel="Archived">
          <span aria-hidden>A</span>
        </ToolbarButton>
      </Toolbar>
      <Separator />
      <Skeleton className="h-4 w-24" />
      <Skeleton animation="pulse" className="size-8 rounded-full" />
      <Skeleton shape="circle" size="lg" speed={1.2} />
      <SkeletonText lines={2} />
      <SkeletonRegion avatar lines={2} loading={false}>
        Loaded
      </SkeletonRegion>
      <Loader />
      <Loader variant="dots" delay={200} speed={1.2} />
      <Loader variant="bars" size="sm" aria-hidden="true" />
      <TooltipProvider delay={300}>
        <Tooltip type="label" shortcut="mod+b">
          <TooltipTrigger render={<Button size="icon" aria-label="Bold" />}>B</TooltipTrigger>
          <TooltipContent arrow side="inline-end">
            Bold <TooltipShortcut>Ctrl B</TooltipShortcut>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Popover>
        <PopoverTrigger render={<Button />}>Share</PopoverTrigger>
        <PopoverContent arrow showClose>
          <PopoverTitle>Share</PopoverTitle>
          <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
          <PopoverClose render={<Button size="sm" />}>Done</PopoverClose>
        </PopoverContent>
      </Popover>
      <Menu>
        <MenuTrigger render={<Button />}>Actions</MenuTrigger>
        <MenuContent arrow>
          <MenuItem value="rename" shortcut="mod+r">Rename</MenuItem>
          <MenuCheckboxItem value="pin">Pin</MenuCheckboxItem>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>Move to</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem value="inbox">Inbox</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuItem value="delete" destructive>Delete</MenuItem>
        </MenuContent>
      </Menu>
      <Menubar aria-label="Probe bar">
        <Menu>
          <MenuTrigger>File</MenuTrigger>
          <MenuContent>
            <MenuItem value="new">New</MenuItem>
          </MenuContent>
        </Menu>
      </Menubar>
      <Dialog>
        <DialogTrigger render={<Button />}>Edit</DialogTrigger>
        <DialogContent showClose>
          <DialogTitle>Edit</DialogTitle>
          <DialogDescription>Make changes here.</DialogDescription>
          <DialogClose render={<Button size="sm" />}>Done</DialogClose>
        </DialogContent>
      </Dialog>
      <Command className="max-w-sm">
        <CommandInput />
        <CommandEmpty />
        <CommandList>
          <CommandItem value="new" shortcut="mod+n">New file</CommandItem>
          <CommandItem value="open">Open</CommandItem>
        </CommandList>
      </Command>
      <ExpandingSearch label="Search docs" items={[{ id: "a", title: "Alpha", group: "Docs" }]} />
      <TriggerMenu triggers={[{ char: "@", items: ["Aisha", "Omar"] }]}>
        <TriggerMenuInput aria-label="Message" />
      </TriggerMenu>
      <MentionInput aria-label="Comment" name="comment" triggers={[{ char: "@", type: "person", items: [{ value: "a", label: "Aisha" }] }]} />
      <Drawer side="end">
        <DrawerTrigger render={<Button />}>Filters</DrawerTrigger>
        <DrawerContent showClose>
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>Narrow down the results.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>Choose what to show.</DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button size="sm" />}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <Dialog alert>
        <DialogTrigger render={<Button variant="destructive" />}>Delete</DialogTrigger>
        <DialogContent>
          <DialogTitle>Delete this?</DialogTitle>
          <DialogDescription>It cannot be undone.</DialogDescription>
          <DialogCancel>Cancel</DialogCancel>
          <DialogAction destructive>Delete</DialogAction>
        </DialogContent>
      </Dialog>
      <Button onClick={() => toast.success("Saved", { description: "Your changes are in." })}>Save</Button>
      <Toaster position="bottom-end" closeButton />
      <Button onClick={() => undoToast.push({ key: "row", item: null })}>Delete row</Button>
      <UndoToaster position="bottom-start" />
      <EmptyState preset="no-results" size="sm" variant="dashed" />
      <MorphSelect label="Status" items={[{ value: "todo", label: "Todo" }, { value: "done", label: "Done" }]} defaultValue="todo" name="status" />
      <TagInput aria-label="Tags" defaultValue={["a", "b"]} suggestions={["alpha", "beta"]} name="tags" />
      <ScrubInput label="W" aria-label="Width" defaultValue={24} min={0} max={100} unit="px" name="width" />
      <InlineEdit label="Name" defaultValue="Atlas" onSave={() => {}} />
      <RichTextEditor aria-label="Notes" defaultValue="<p>Hello</p>" name="notes" />
      <AnnouncementBar
        tone="info"
        messages={[
          { id: "a", message: "Version 2 is out.", action: { label: "Read more", href: "#" } },
          { id: "b", message: "Maintenance on Friday." },
        ]}
        controls
        storageKey="host-probe"
      />
      <Marquee label="Logos" controls>
        <span>Atlas</span>
        <span>Beacon</span>
      </Marquee>
      <SoundProvider volume={0.5}>
        <Button onClick={() => sounds.success.play()}>Play</Button>
      </SoundProvider>
      <div style={{ height: 80 }}>
        <Resizable>
          <ResizablePanel defaultSize={30} minSize={20} collapsible>
            Files
          </ResizablePanel>
          <ResizableHandle withHandle aria-label="Resize files" />
          <ResizablePanel>Editor</ResizablePanel>
        </Resizable>
      </div>
      <ImageCropper
        aria-label="Probe photo"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='48'%3E%3Crect width='64' height='48' fill='%23ccc'/%3E%3C/svg%3E"
        ratios
        onSave={() => {}}
      />
      <FileDropzone aria-label="Probe files" accept={["image/*", ".pdf"]} maxFiles={3} onUpload={async () => {}} name="probe-files" />
      <SignaturePad aria-label="Probe signature" size="sm" penControls typedFallback />
      <Separator orientation="vertical" decorative={false} />
      <AvatarGroup aria-label="Team">
        <Avatar name="Ada Lovelace">
          <AvatarImage src="/ada.png" />
          <AvatarFallback />
          <AvatarBadge label="Online" />
        </Avatar>
        <Avatar name="نورة العتيبي" />
        <AvatarGroupCount count={3} />
      </AvatarGroup>
      <Card interactive selected>
        <CardHeader>
          <CardTitle as="h2">
            <a href="#card" className={cardTargetClass}>
              Card
            </a>
          </CardTitle>
        </CardHeader>
        <CardContent>Content</CardContent>
      </Card>
      <Collapsible variant="outline">
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsiblePanel keepMounted>More</CollapsiblePanel>
      </Collapsible>
      <Accordion variant="cards" motion="bouncy" defaultValue={["one"]}>
        <AccordionItem value="one">
          <AccordionHeader>
            <AccordionTrigger>One</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>First</AccordionPanel>
        </AccordionItem>
      </Accordion>
      <Tree
        aria-label="Probe files"
        items={[{ value: "src", label: "src", children: [{ value: "src/a.ts", label: "a.ts" }] }]}
        defaultExpanded={["src"]}
        icons
        checkable
      />
      <Waterfall
        aria-label="Probe trace"
        items={[
          { value: "a", label: "a", start: 0, duration: 100, children: [{ value: "b", label: "b", start: 10, duration: 40 }] },
        ]}
        defaultExpanded={["a"]}
      />
      <Table aria-label="Probe rows">
        <TableBody>
          <TableRow>
            <TableCell>One</TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <DataTable aria-label="Probe data" data={ROWS} columns={COLUMNS} searchable filterable />
      <DataGrid aria-label="Probe grid" data={ROWS} columns={COLUMNS} onCellsChange={() => {}} />
      <TreeTable aria-label="Probe branches" data={ROWS} columns={COLUMNS} getRowId={(row) => row.id} />
      <AsyncTable
        aria-label="Probe server"
        columns={COLUMNS}
        getRowId={(row) => row.id}
        load={async () => ({ rows: ROWS, rowCount: ROWS.length })}
      />
      <EditableTable
        aria-label="Probe edits"
        data={ROWS}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        onDataChange={() => {}}
      />
      <Spreadsheet aria-label="Probe sheet" rows={3} columns={3} />
      <Badge variant="success">Ready</Badge>
      <Badge animated contentKey="draft" variant="warning">
        Draft
      </Badge>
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

// The page of the step where only Field (and what it needs) is installed: a native control in a
// Field, since Input and Textarea are not there yet.
async function writeFieldProbe(h: Host, rel: string): Promise<string> {
  const source = `"use client";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  FieldValidIndicator,
} from "${h.alias}components/okui/field";

export default function Page() {
  return (
    <form>
      <FieldSet>
        <FieldLegend>Account</FieldLegend>
        <FieldGroup>
          <Field name="email" orientation="horizontal">
            <input type="email" required />
            <FieldContent>
              <FieldLabel optional>Email</FieldLabel>
              <FieldTitle>Title</FieldTitle>
              <FieldDescription>Where we write to you</FieldDescription>
              <FieldError match="valueMissing" />
              <FieldError errors={["Too short"]} />
              <FieldValidIndicator />
            </FieldContent>
          </Field>
          <FieldSeparator>or</FieldSeparator>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
`;
  await mkdir(join(h.dir, rel, ".."), { recursive: true });
  await writeFile(join(h.dir, rel), source);
  return rel;
}
