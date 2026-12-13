// SPDX-License-Identifier: Apache-2.0
//
// The proof for "one source for the look maps". Every component that has a look map is rendered in
// each of the three looks, at each of its sizes, and the class string of its box (and of its popup,
// where it has one that can be drawn open on the server) is recorded in a snapshot, together with a
// hash of every class attribute in the markup. The snapshot was written from the code as it was
// before the maps moved into one module, and it must not change with them: if a snapshot differs,
// the refactor is wrong, not the snapshot.
//
// The depth is recorded too: left to the look (only `soft` has it), forced on and forced off.
//
// Popups are drawn open where a component can start open (`defaultOpen`): Select, Menu, Drawer,
// Popover, Dialog, Command dialog, Date picker, Color picker. Five lists open only on a pointer or a
// key, which a server render does not have, so they are not here: the suggestions of an Input, the
// country list of a Phone input, the list of a Tag input, the list of a Trigger menu and the list of
// an Expanding search. Their maps are the same constants as the popups that are drawn here.
import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";

import { BarChart } from "../../registry/okui/components/bar-chart";
import { Button } from "../../registry/okui/components/button";
import { Calendar } from "../../registry/okui/components/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "../../registry/okui/components/card";
import { CodeInput } from "../../registry/okui/components/code-input";
import { ColorPicker } from "../../registry/okui/components/color-picker";
import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../registry/okui/components/command";
import { ConfirmMorph } from "../../registry/okui/components/confirm-morph";
import { DateInput, TimeInput } from "../../registry/okui/components/date-input";
import { DatePicker } from "../../registry/okui/components/date-picker";
import { Dialog, DialogContent, DialogTitle } from "../../registry/okui/components/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "../../registry/okui/components/drawer";
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle,
} from "../../registry/okui/components/empty-state";
import { ExpandingSearch } from "../../registry/okui/components/expanding-search";
import { FileDropzone } from "../../registry/okui/components/file-dropzone";
import { FunnelChart } from "../../registry/okui/components/funnel-chart";
import { Gauge } from "../../registry/okui/components/gauge-chart";
import { InlineEdit } from "../../registry/okui/components/inline-edit";
import { Input, InputGroup, InputGroupInput } from "../../registry/okui/components/input";
import { Line, LineChart } from "../../registry/okui/components/line-chart";
import { MentionInput } from "../../registry/okui/components/mention-input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../../registry/okui/components/menu";
import { Menubar } from "../../registry/okui/components/menu";
import { PhoneInput } from "../../registry/okui/components/phone-input";
import { Popover, PopoverContent, PopoverTrigger } from "../../registry/okui/components/popover";
import { RadialBar, RadialChart } from "../../registry/okui/components/radial-chart";
import { RichTextEditor } from "../../registry/okui/components/rich-text-editor";
import { Ring, RingChart } from "../../registry/okui/components/ring-chart";
import { SankeyChart, SankeyLink, SankeyNode } from "../../registry/okui/components/sankey-chart";
import { Segmented, SegmentedItem } from "../../registry/okui/components/segmented";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../registry/okui/components/select";
import { Switch } from "../../registry/okui/components/switch";
import { TagInput } from "../../registry/okui/components/tag-input";
import { Textarea } from "../../registry/okui/components/textarea";
import { Toggle } from "../../registry/okui/components/toggle";
import { Toolbar, ToolbarButton } from "../../registry/okui/components/toolbar";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";

const LOOKS = ["outline", "soft", "bare"] as const;
const DEPTHS = { default: undefined, raised: true, flat: false } as const;
const FIELD_SIZES = ["xs", "sm", "default", "lg", "xl", "2xl"] as const;
const THREE = ["sm", "default", "lg"] as const;

type Sample = {
  /** Where a case is drawn: `box` is the `data-slot` of the element whose classes are written out. */
  box?: string;
  /** The `data-slot` of an open popup, when the case draws one. */
  popup?: string;
  render: () => ReactElement;
};

type Attributes = Record<string, string>;
type Tag = { name: string; attributes: Attributes };

const decode = (value: string) =>
  value
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");

/** The opening tags of a markup. React escapes `>` inside a value, so a tag ends at the first `>`. */
function tagsOf(html: string): Tag[] {
  return [...html.matchAll(/<([a-z][a-z0-9-]*)((?:\s[^>]*)?)>/g)].map((match) => ({
    name: match[1]!,
    attributes: Object.fromEntries(
      [...match[2]!.matchAll(/\s([\w:.-]+)="([^"]*)"/g)].map((pair) => [
        pair[1]!,
        decode(pair[2]!),
      ]),
    ),
  }));
}

const classOf = (tag: Tag | undefined) => tag?.attributes.class ?? null;

function recordOf(sample: Sample, html: string) {
  const tags = tagsOf(html);
  const box = sample.box ? tags.find((tag) => tag.attributes["data-slot"] === sample.box) : tags[0];
  const classes = tags.map(classOf).filter((value): value is string => value !== null);
  return {
    box: classOf(box),
    ...(sample.popup
      ? { popup: classOf(tags.find((tag) => tag.attributes["data-slot"] === sample.popup)) }
      : {}),
    classes: classes.length,
    hash: createHash("sha256").update(classes.join("\n")).digest("hex").slice(0, 16),
  };
}

const html = (element: ReactElement) => renderToStaticMarkup(element);

/** One case in the three looks, each with the depth left to the look, forced on and forced off. */
function recordCase(sample: Sample) {
  const out: Record<string, unknown> = {};
  for (const look of LOOKS) {
    for (const [depthName, depth] of Object.entries(DEPTHS)) {
      const markup = html(
        <MessagesProvider lang="en">
          <FieldLookProvider variant={look} depth={depth}>
            {sample.render()}
          </FieldLookProvider>
        </MessagesProvider>,
      );
      const record = recordOf(sample, markup);
      // The box and the popup are written out once per look; the other depths keep only the hash.
      out[`${look}/${depthName}`] = depthName === "default" ? record : { hash: record.hash };
    }
  }
  return out;
}

const items = [{ value: "a", label: "A" }];
const data = [
  { month: "Jan", a: 3, b: 5 },
  { month: "Feb", a: 2, b: 4 },
];
const rings = [
  { label: "Email", value: 42, maxValue: 100, color: "chart-1" },
  { label: "Social", value: 28, maxValue: 100, color: "chart-2" },
];

const CASES: Record<string, Sample> = {};
const add = (name: string, sample: Sample) => {
  if (name in CASES) throw new Error(`duplicate case ${name}`);
  CASES[name] = sample;
};
const eachSize = (name: string, sizes: readonly string[], make: (size: string) => Sample) => {
  for (const size of sizes) add(`${name} ${size}`, make(size));
};

// ---- Fields -------------------------------------------------------------------------------------

eachSize("input", FIELD_SIZES, (size) => ({
  render: () => <Input size={size as "sm"} aria-label="x" />,
}));
eachSize("input filled, invalid", ["default"], () => ({
  render: () => <Input aria-label="x" defaultValue="a" aria-invalid />,
}));
eachSize("input group", FIELD_SIZES, (size) => ({
  box: "input-group",
  render: () => (
    <InputGroup size={size as "sm"}>
      <InputGroupInput aria-label="x" />
    </InputGroup>
  ),
}));
eachSize("textarea", FIELD_SIZES, (size) => ({
  render: () => <Textarea size={size as "sm"} aria-label="x" />,
}));
eachSize("select field", FIELD_SIZES, (size) => ({
  box: "select-field",
  render: () => (
    <Select size={size as "sm"} items={items}>
      <SelectTrigger aria-label="x" />
    </Select>
  ),
}));
eachSize("select list (open)", ["default"], () => ({
  box: "select-field",
  popup: "select-content",
  render: () => (
    <Select defaultOpen>
      <SelectTrigger aria-label="x" />
      <SelectContent>
        <SelectItem value="a">A</SelectItem>
      </SelectContent>
    </Select>
  ),
}));
eachSize("date input", FIELD_SIZES, (size) => ({
  box: "date-input",
  render: () => <DateInput size={size as "sm"} aria-label="x" />,
}));
eachSize("time input", ["default"], () => ({
  box: "time-input",
  render: () => <TimeInput aria-label="x" />,
}));
eachSize("date picker", FIELD_SIZES, (size) => ({
  box: "date-picker-field",
  render: () => <DatePicker size={size as "sm"} aria-label="x" />,
}));
eachSize("date picker (open)", ["default"], () => ({
  box: "date-picker-field",
  popup: "date-picker-content",
  render: () => <DatePicker defaultOpen aria-label="x" />,
}));
eachSize("code input", FIELD_SIZES, (size) => ({
  box: "otp-input-slot",
  render: () => <CodeInput size={size as "sm"} length={4} defaultValue="12" aria-label="x" />,
}));
eachSize("phone input", FIELD_SIZES, (size) => ({
  box: "input-group",
  render: () => <PhoneInput size={size as "sm"} aria-label="x" countries={["SA", "AE"]} />,
}));
eachSize("tag input", FIELD_SIZES, (size) => ({
  box: "tag-input",
  render: () => <TagInput size={size as "sm"} aria-label="x" defaultValue={["one"]} />,
}));
eachSize("mention input", FIELD_SIZES, (size) => ({
  box: "token-input-editor",
  render: () => (
    <MentionInput
      size={size as "sm"}
      aria-label="x"
      triggers={[{ char: "@", type: "person", items: [] }]}
    />
  ),
}));
eachSize("expanding search, open", FIELD_SIZES, (size) => ({
  box: "expanding-search-field",
  render: () => (
    <ExpandingSearch size={size as "sm"} label="x" defaultOpen items={[]} expandedWidth={220} />
  ),
}));
eachSize("expanding search, closed", FIELD_SIZES, (size) => ({
  box: "expanding-search-field",
  render: () => (
    <ExpandingSearch
      size={size as "sm"}
      label="x"
      items={[]}
      shortcut="mod+k"
      collapsedWidth={200}
    />
  ),
}));
eachSize("rich text editor", THREE, (size) => ({
  render: () => <RichTextEditor size={size as "sm"} aria-label="x" />,
}));
eachSize("file dropzone", THREE, (size) => ({
  box: "file-input-dropzone",
  render: () => <FileDropzone size={size as "sm"} aria-label="x" />,
}));
eachSize("file dropzone compact", THREE, (size) => ({
  box: "file-input-dropzone",
  render: () => <FileDropzone size={size as "sm"} layout="compact" aria-label="x" />,
}));
eachSize("color picker, popover", ["default"], () => ({
  box: "popover-trigger",
  render: () => <ColorPicker popover label="x" />,
}));
eachSize("color picker, popover (open)", ["default"], () => ({
  box: "popover-trigger",
  popup: "popover-content",
  render: () => <ColorPicker popover label="x" defaultOpen />,
}));
eachSize("inline edit", ["default"], () => ({
  render: () => <InlineEdit label="x" defaultValue="a" />,
}));
eachSize("inline edit, editing", ["default"], () => ({
  render: () => <InlineEdit label="x" defaultValue="a" defaultEditing />,
}));
eachSize("segmented", THREE, (size) => ({
  render: () => (
    <Segmented size={size as "sm"} aria-label="x" defaultValue="a">
      <SegmentedItem value="a">A</SegmentedItem>
      <SegmentedItem value="b">B</SegmentedItem>
    </Segmented>
  ),
}));
eachSize("segmented solid", THREE, (size) => ({
  render: () => (
    <Segmented variant="solid" size={size as "sm"} aria-label="x" defaultValue="a">
      <SegmentedItem value="a">A</SegmentedItem>
      <SegmentedItem value="b">B</SegmentedItem>
    </Segmented>
  ),
}));

// ---- Command and the popups that open on defaultOpen -----------------------------------------------

add("command", {
  render: () => (
    <Command>
      <CommandInput aria-label="x" />
      <CommandList>
        <CommandGroup>
          <CommandItem value="a">A</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
});
add("command dialog (open)", {
  popup: "dialog-content",
  render: () => (
    <CommandDialog defaultOpen>
      <CommandInput aria-label="x" />
      <CommandList>
        <CommandGroup>
          <CommandItem value="a">A</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  ),
});
add("menu (open)", {
  popup: "menu-content",
  render: () => (
    <Menu defaultOpen>
      <MenuTrigger>Open</MenuTrigger>
      <MenuContent>
        <MenuItem value="a">A</MenuItem>
      </MenuContent>
    </Menu>
  ),
});
add("menu bar", {
  render: () => (
    <Menubar aria-label="x">
      <Menu>
        <MenuTrigger>File</MenuTrigger>
        <MenuContent>
          <MenuItem value="a">A</MenuItem>
        </MenuContent>
      </Menu>
    </Menubar>
  ),
});
add("drawer (open)", {
  box: "drawer-trigger",
  popup: "drawer-content",
  render: () => (
    <Drawer defaultOpen>
      <DrawerTrigger>Open</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>T</DrawerTitle>
      </DrawerContent>
    </Drawer>
  ),
});
add("popover (open)", {
  box: "popover-trigger",
  popup: "popover-content",
  render: () => (
    <Popover defaultOpen>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent>Hi</PopoverContent>
    </Popover>
  ),
});
add("dialog (open)", {
  popup: "dialog-content",
  render: () => (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>T</DialogTitle>
      </DialogContent>
    </Dialog>
  ),
});

// ---- Actions and surfaces ---------------------------------------------------------------------------

for (const variant of ["default", "outline", "secondary", "ghost", "destructive"] as const) {
  eachSize(`button ${variant}`, ["xs", "sm", "default", "lg", "xl", "2xl"], (size) => ({
    render: () => (
      <Button variant={variant} size={size as "sm"}>
        x
      </Button>
    ),
  }));
}
for (const variant of ["default", "outline", "soft"] as const) {
  eachSize(`toggle ${variant}`, THREE, (size) => ({
    render: () => (
      <Toggle variant={variant} size={size as "sm"}>
        x
      </Toggle>
    ),
  }));
}
for (const variant of ["ghost", "outline", "secondary"] as const) {
  eachSize(`toolbar ${variant}`, THREE, (size) => ({
    render: () => (
      <Toolbar aria-label="x" variant={variant} size={size as "sm"}>
        <ToolbarButton>x</ToolbarButton>
      </Toolbar>
    ),
  }));
}
for (const variant of ["default", "outline", "secondary", "ghost", "destructive"] as const) {
  eachSize(`confirm morph ${variant}`, THREE, (size) => ({
    render: () => <ConfirmMorph label="x" prompt="y" variant={variant} size={size as "sm"} />,
  }));
}
eachSize("confirm morph (asking)", THREE, (size) => ({
  render: () => <ConfirmMorph label="x" prompt="y" defaultOpen size={size as "sm"} />,
}));
for (const size of ["default", "sm"] as const) {
  for (const variant of ["outline", "muted", "soft", "bare"] as const) {
    add(`card ${variant} ${size}`, {
      render: () => (
        <Card variant={variant} size={size}>
          <CardHeader>
            <CardTitle>T</CardTitle>
          </CardHeader>
          <CardContent>C</CardContent>
        </Card>
      ),
    });
  }
}
add("calendar", { render: () => <Calendar defaultValue="2026-11-12" aria-label="x" /> });
add("switch", { render: () => <Switch aria-label="x" /> });
add("empty state", {
  render: () => (
    <EmptyState>
      <EmptyStateTitle>T</EmptyStateTitle>
      <EmptyStateDescription>D</EmptyStateDescription>
    </EmptyState>
  ),
});

// ---- Charts (their surface follows the look) -------------------------------------------------------

add("line chart surface", {
  render: () => (
    <LineChart data={data} aria-label="x" surface>
      <Line dataKey="a" />
    </LineChart>
  ),
});
add("bar chart surface", {
  render: () => (
    <BarChart
      data={data}
      x="month"
      series={[{ key: "a", label: "A" }]}
      aria-label="x"
      width={400}
      height={240}
      animate={false}
      surface
    />
  ),
});
add("funnel chart surface", {
  render: () => (
    <FunnelChart
      data={[
        { label: "A", value: 10 },
        { label: "B", value: 5 },
      ]}
      aria-label="x"
      surface
    />
  ),
});
add("gauge surface", {
  render: () => <Gauge aria-label="x" height={300} value={66} width={400} surface />,
});
add("radial chart surface", {
  render: () => (
    <RadialChart
      angleType="band"
      data={data}
      xDataKey="month"
      series={[{ dataKey: "a", label: "A" }]}
      maxValue="stacked"
      aria-label="x"
      surface
    >
      <RadialBar />
    </RadialChart>
  ),
});
add("ring chart surface", {
  render: () => (
    <RingChart data={rings} aria-label="x" surface>
      {rings.map((ring, index) => (
        <Ring index={index} key={ring.label} animate={false} />
      ))}
    </RingChart>
  ),
});
add("sankey chart surface", {
  render: () => (
    <SankeyChart
      data={{
        nodes: [{ name: "A" }, { name: "B" }],
        links: [{ source: 0, target: 1, value: 3 }],
      }}
      aria-label="x"
      animate={false}
      surface
    >
      <SankeyLink />
      <SankeyNode />
    </SankeyChart>
  ),
});

describe("every look map renders the same classes in each look, size and depth", () => {
  for (const [name, sample] of Object.entries(CASES)) {
    test(name, () => {
      expect(recordCase(sample)).toMatchSnapshot();
    });
  }
});
