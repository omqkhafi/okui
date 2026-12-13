// SPDX-License-Identifier: Apache-2.0
import type { ReactNode } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { Avatar, AvatarFallback } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Calendar } from "@/components/okui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { CodeInput } from "@/components/okui/code-input";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { DateInput, TimeInput } from "@/components/okui/date-input";
import { DatePicker } from "@/components/okui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";
import { ExpandingSearch } from "@/components/okui/expanding-search";
import { FileDropzone } from "@/components/okui/file-dropzone";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";
import { Kbd } from "@/components/okui/kbd";
import { MentionInput } from "@/components/okui/mention-input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { Meter, MeterIndicator, MeterTrack } from "@/components/okui/meter";
import { PhoneInput } from "@/components/okui/phone-input";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/okui/popover";
import { Radio, RadioItem } from "@/components/okui/radio";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Separator } from "@/components/okui/separator";
import { Skeleton } from "@/components/okui/skeleton";
import { Switch } from "@/components/okui/switch";
import { TagInput } from "@/components/okui/tag-input";
import { Textarea } from "@/components/okui/textarea";
import { Toggle } from "@/components/okui/toggle";
import { Toolbar, ToolbarButton } from "@/components/okui/toolbar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

/** The three looks of a field: the columns of the page. */
export const LOOKS = ["outline", "soft", "bare"] as const;
export type LookName = (typeof LOOKS)[number];

export const GROUPS = [
  { id: "field", title: "Field", note: "Follows the look" },
  { id: "surface", title: "Surface", note: "Follows the look" },
  { id: "popup", title: "Popup", note: "Follows the look" },
  { id: "action", title: "Action", note: "Follows the look" },
  { id: "selection", title: "Selection", note: "Does not follow it; here for edges and heights" },
  { id: "feedback", title: "Feedback", note: "Does not follow it; here for edges and heights" },
  { id: "display", title: "Display", note: "Does not follow it; here for edges and heights" },
] as const;
export type GroupId = (typeof GROUPS)[number]["id"];

/**
 * One row of the page. The measuring script reads what it needs from the attributes the page draws
 * from these fields, so nothing is written twice. A token is a custom property name without `var()`.
 */
export type Row = {
  group: GroupId;
  component: string;
  /** The component's own variant, when it has one that is not a look. */
  variant?: string;
  size?: string;
  /** The rule that applies to its rest edge: an interactive box draws the strong edge, a container the hairline. */
  role?: "interactive" | "container";
  /** The token the height is expected to read. */
  height?: string;
  /** The token the corner radius is expected to read. */
  radius?: string;
  /** The token the box is filled with in `soft`. */
  softFill?: string;
  /** The element to measure, as a selector inside the sample. Without it, the first element. */
  box?: string;
  /** A selector inside the sample to press (or hover, for `hover`) to open a popup, measured through `popup`. */
  opens?: string;
  hover?: boolean;
  /** The selector of the open popup, in the whole document. */
  popup?: string;
  /** The source file, for the findings. */
  file: string;
  render: () => ReactNode;
};

const SIZES = ["xs", "sm", "default", "lg", "xl", "2xl"] as const;
type Size = (typeof SIZES)[number];
const CONTROL: Record<Size, string> = {
  xs: "--ok-control-xs",
  sm: "--ok-control-sm",
  default: "--ok-control-md",
  lg: "--ok-control-lg",
  xl: "--ok-control-xl",
  "2xl": "--ok-control-2xl",
};
const RADIUS: Record<Size, string> = {
  xs: "--ok-radius-control-xs",
  sm: "--ok-radius-control-sm",
  default: "--ok-radius-control",
  lg: "--ok-radius-control-lg",
  xl: "--ok-radius-control-xl",
  "2xl": "--ok-radius-control-2xl",
};

const C = "registry/okui/components";

// The height and radius of a control of this size.
const sized = (size: Size) => ({ height: CONTROL[size], radius: RADIUS[size], size });
const eachSize = (make: (size: Size) => Row, sizes: readonly Size[] = SIZES): Row[] =>
  sizes.map(make);

const FIELD = { group: "field", role: "interactive", softFill: "--muted" } as const;
const ACTION = { group: "action", role: "interactive" } as const;

const countries = ["SA", "AE", "KW"];
const SELECT_ITEMS = ["Viewer", "Editor", "Admin"];

export const ROWS: Row[] = [
  // Field: the text controls, at every size.
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "input",
    variant: "text",
    file: `${C}/input.tsx`,
    render: () => <Input size={size} aria-label="Text" placeholder="Text" />,
  })),
  ...(["search", "email", "url", "tel", "number", "password", "date", "time"] as const).map(
    (type): Row => ({
      ...FIELD,
      ...sized("default"),
      component: "input",
      variant: type,
      box: "input",
      file: `${C}/input.tsx`,
      render: () => <Input type={type} aria-label={type} />,
    }),
  ),
  ...eachSize((size) => ({
    ...FIELD,
    radius: RADIUS[size],
    size,
    component: "textarea",
    file: `${C}/textarea.tsx`,
    render: () => <Textarea size={size} aria-label="Notes" placeholder="Notes" rows={1} />,
  })),
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "input-group",
    file: `${C}/input.tsx`,
    render: () => (
      <InputGroup size={size}>
        <InputGroupAddon align="inline-start">
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Amount" placeholder="0.00" />
      </InputGroup>
    ),
  })),
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "select",
    box: "[data-slot=select-field]",
    file: `${C}/select.tsx`,
    render: () => (
      <Select size={size} placeholder="Select">
        <SelectTrigger aria-label="Role" />
        <SelectContent>
          {SELECT_ITEMS.map((name) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ),
  })),
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "date-input",
    box: "[data-slot=date-input]",
    file: `${C}/date-input.tsx`,
    render: () => <DateInput size={size} aria-label="Date" />,
  })),
  {
    ...FIELD,
    ...sized("default"),
    component: "time-input",
    box: "[data-slot=time-input]",
    file: `${C}/date-input.tsx`,
    render: () => <TimeInput aria-label="Time" />,
  },
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "date-picker",
    box: "[data-slot=date-picker-field]",
    file: `${C}/date-picker.tsx`,
    render: () => <DatePicker size={size} aria-label="Date" />,
  })),
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "code-input",
    box: "[data-slot=otp-input-slot]",
    file: `${C}/code-input.tsx`,
    render: () => <CodeInput size={size} length={4} defaultValue="12" aria-label="Code" />,
  })),
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "phone-input",
    box: "input[type=tel]",
    file: `${C}/phone-input.tsx`,
    render: () => <PhoneInput size={size} aria-label="Phone" countries={countries} />,
  })),
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "tag-input",
    box: "[data-slot=tag-input]",
    file: `${C}/tag-input.tsx`,
    render: () => <TagInput size={size} aria-label="Tags" defaultValue={["one"]} />,
  })),
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "mention-input",
    box: "[data-slot=token-input-editor]",
    file: `${C}/mention-input.tsx`,
    render: () => (
      <MentionInput
        size={size}
        multiline={false}
        aria-label="Comment"
        placeholder="Comment"
        triggers={[
          { char: "@", type: "person", items: [{ value: "maya", label: "Maya", description: "" }] },
        ]}
      />
    ),
  })),
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "expanding-search",
    variant: "open",
    box: "[data-slot=expanding-search-field] > div",
    file: `${C}/expanding-search.tsx`,
    render: () => (
      <ExpandingSearch size={size} label="Search" defaultOpen items={[]} expandedWidth={220} />
    ),
  })),
  ...eachSize((size) => ({
    ...FIELD,
    ...sized(size),
    component: "expanding-search",
    variant: "closed",
    box: "[data-slot=expanding-search-field] > div",
    file: `${C}/expanding-search.tsx`,
    render: () => (
      <ExpandingSearch
        size={size}
        label="Search"
        items={[]}
        shortcut="mod+k"
        collapsedWidth={200}
        placeholder="Search"
      />
    ),
  })),
  // The shortcut chip inside the closed search.
  {
    group: "field",
    component: "expanding-search",
    variant: "shortcut-chip",
    size: "default",
    box: "[data-slot=expanding-search-field] kbd",
    file: `${C}/expanding-search.tsx`,
    render: () => (
      <ExpandingSearch
        label="Search"
        items={[]}
        shortcut="mod+k"
        collapsedWidth={200}
        placeholder="Search"
      />
    ),
  },
  ...eachSize(
    (size) => ({
      ...FIELD,
      size,
      component: "file-dropzone",
      variant: "full",
      box: "[data-slot=file-input-dropzone]",
      file: `${C}/file-dropzone.tsx`,
      render: () => <FileDropzone size={size as "sm"} aria-label="Files" />,
    }),
    ["sm", "default", "lg"],
  ),
  ...eachSize(
    (size) => ({
      ...FIELD,
      size,
      component: "file-dropzone",
      variant: "compact",
      box: "[data-slot=file-input-dropzone]",
      file: `${C}/file-dropzone.tsx`,
      render: () => <FileDropzone size={size as "sm"} layout="compact" aria-label="Files" />,
    }),
    ["sm", "default", "lg"],
  ),

  // Surface.
  ...(["default", "sm"] as const).map((size): Row => ({
    group: "surface",
    role: "container",
    softFill: "--card",
    radius: "--ok-radius-surface-lg",
    component: "card",
    size,
    file: `${C}/card.tsx`,
    render: () => (
      <Card size={size} className="w-48">
        <CardHeader>
          <CardTitle>Card</CardTitle>
        </CardHeader>
        <CardContent>Content</CardContent>
      </Card>
    ),
  })),
  {
    group: "surface",
    radius: "--ok-radius-surface-lg",
    component: "card",
    variant: "muted",
    file: `${C}/card.tsx`,
    render: () => (
      <Card variant="muted" className="w-48">
        <CardContent>Muted</CardContent>
      </Card>
    ),
  },
  {
    group: "surface",
    role: "container",
    softFill: "--card",
    component: "calendar",
    file: `${C}/calendar.tsx`,
    render: () => <Calendar defaultValue="2026-11-12" aria-label="Calendar" />,
  },

  // Popup: each opens on a press, a hover for the tooltip, and is measured while open.
  {
    group: "popup",
    role: "container",
    softFill: "--popover|--secondary",
    radius: "--ok-radius-surface",
    component: "popover",
    opens: "button",
    popup: ".ok-popup",
    file: `${C}/popover.tsx`,
    render: () => (
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>Open</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Popover</PopoverTitle>
        </PopoverContent>
      </Popover>
    ),
  },
  {
    group: "popup",
    role: "container",
    softFill: "--popover|--secondary",
    radius: "--ok-radius-surface",
    component: "menu",
    opens: "button",
    popup: ".ok-popup",
    file: `${C}/menu.tsx`,
    render: () => (
      <Menu>
        <MenuTrigger render={<Button variant="outline" />}>Open</MenuTrigger>
        <MenuContent>
          <MenuItem value="rename">Rename</MenuItem>
          <MenuItem value="archive">Archive</MenuItem>
        </MenuContent>
      </Menu>
    ),
  },
  {
    group: "popup",
    role: "container",
    softFill: "--popover|--secondary",
    radius: "--ok-radius-surface",
    component: "select",
    variant: "list",
    opens: "[data-slot=select-trigger]",
    popup: ".ok-popup",
    file: `${C}/select.tsx`,
    render: () => (
      <Select placeholder="Select">
        <SelectTrigger aria-label="Role" />
        <SelectContent>
          {SELECT_ITEMS.map((name) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ),
  },
  {
    group: "popup",
    role: "container",
    softFill: "--popover|--secondary",
    component: "command",
    file: `${C}/command.tsx`,
    render: () => (
      <Command className="w-56">
        <CommandInput aria-label="Command" />
        <CommandList>
          <CommandGroup>
            <CommandItem value="a">Calendar</CommandItem>
            <CommandItem value="b">Settings</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    ),
  },
  {
    group: "popup",
    role: "container",
    softFill: "--popover|--secondary",
    radius: "--ok-radius-surface-lg",
    component: "dialog",
    opens: "button",
    popup: ".group\\/dialog",
    file: `${C}/dialog.tsx`,
    render: () => (
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dialog</DialogTitle>
            <DialogDescription>Text</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    ),
  },

  // Action.
  ...(["outline", "default", "secondary", "ghost", "destructive"] as const).flatMap((variant) =>
    eachSize(
      (size) => ({
        ...ACTION,
        ...sized(size),
        role: variant === "outline" ? "interactive" : undefined,
        softFill: variant === "outline" ? "--muted" : undefined,
        component: "button",
        variant,
        file: `${C}/button.tsx`,
        render: () => (
          <Button variant={variant} size={size}>
            Button
          </Button>
        ),
      }),
      variant === "outline" ? SIZES : ["default"],
    ),
  ),
  ...(["default", "outline", "soft", "solid"] as const).flatMap((variant) =>
    (["sm", "default", "lg"] as const).map((size): Row => ({
      ...ACTION,
      ...sized(size),
      role: variant === "outline" ? "interactive" : undefined,
      component: "toggle",
      variant,
      file: `${C}/toggle.tsx`,
      render: () => (
        <Toggle variant={variant} size={size}>
          Toggle
        </Toggle>
      ),
    })),
  ),
  ...(["sm", "default", "lg"] as const).map((size): Row => ({
    ...ACTION,
    ...sized(size),
    softFill: "--muted",
    component: "segmented",
    file: `${C}/segmented.tsx`,
    render: () => (
      <Segmented size={size} aria-label="Range" defaultValue="a">
        <SegmentedItem value="a">Day</SegmentedItem>
        <SegmentedItem value="b">Week</SegmentedItem>
      </Segmented>
    ),
  })),
  ...(["sm", "default", "lg"] as const).map((size): Row => ({
    ...ACTION,
    ...sized(size),
    role: undefined,
    component: "segmented",
    variant: "solid",
    file: `${C}/segmented.tsx`,
    render: () => (
      <Segmented variant="solid" size={size} aria-label="Range" defaultValue="a">
        <SegmentedItem value="a">Day</SegmentedItem>
        <SegmentedItem value="b">Week</SegmentedItem>
      </Segmented>
    ),
  })),
  ...(["ghost", "outline", "secondary"] as const).flatMap((variant) =>
    (["sm", "default", "lg"] as const).map((size): Row => ({
      group: "action",
      role: "container",
      radius: "--ok-radius-surface",
      softFill: "--secondary",
      component: "toolbar",
      variant,
      size,
      file: `${C}/toolbar.tsx`,
      render: () => (
        <Toolbar aria-label="Tools" variant={variant} size={size}>
          <ToolbarButton>One</ToolbarButton>
          <ToolbarButton>Two</ToolbarButton>
        </Toolbar>
      ),
    })),
  ),

  // Selection.
  ...(["sm", "default", "lg"] as const).map((size): Row => ({
    group: "selection",
    role: "interactive",
    component: "checkbox",
    size,
    file: `${C}/checkbox.tsx`,
    render: () => <Checkbox size={size} aria-label="Check" />,
  })),
  ...(["sm", "default", "lg"] as const).map((size): Row => ({
    group: "selection",
    role: "interactive",
    component: "radio",
    size,
    box: "[role=radio]",
    file: `${C}/radio.tsx`,
    render: () => (
      <Radio aria-label="Radio" size={size}>
        <RadioItem value="a" aria-label="A" />
      </Radio>
    ),
  })),
  ...(["sm", "default", "lg"] as const).map((size): Row => ({
    group: "selection",
    role: "interactive",
    component: "switch",
    size,
    file: `${C}/switch.tsx`,
    render: () => <Switch size={size} aria-label="Switch" />,
  })),

  // Feedback.
  ...(["default", "secondary", "outline", "success"] as const).flatMap((variant) =>
    (["sm", "default", "lg", "xl"] as const).map((size): Row => ({
      group: "feedback",
      component: "badge",
      variant,
      size,
      file: `${C}/badge.tsx`,
      render: () => (
        <Badge variant={variant} size={size}>
          Badge
        </Badge>
      ),
    })),
  ),
  ...(["soft", "outline", "solid"] as const).flatMap((variant) =>
    (["sm", "default", "lg"] as const).map((size): Row => ({
      group: "feedback",
      radius: "--ok-radius-surface",
      component: "alert",
      variant,
      size,
      file: `${C}/alert.tsx`,
      render: () => (
        <Alert tone="info" variant={variant} size={size} className="w-56">
          <AlertTitle>Alert</AlertTitle>
          <AlertDescription>Text</AlertDescription>
        </Alert>
      ),
    })),
  ),
  ...(["sm", "default", "lg"] as const).map((size): Row => ({
    group: "feedback",
    component: "meter",
    size,
    box: "[data-slot=meter]",
    file: `${C}/meter.tsx`,
    render: () => (
      <Meter size={size} value={60} aria-label="Usage" className="w-32">
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    ),
  })),

  // Display.
  ...(["sm", "default", "lg", "xl"] as const).map((size): Row => ({
    group: "display",
    component: "avatar",
    size,
    file: `${C}/avatar.tsx`,
    render: () => (
      <Avatar size={size} name="Ada Lovelace">
        <AvatarFallback />
      </Avatar>
    ),
  })),
  ...(["outline", "soft", "solid"] as const).flatMap((variant) =>
    (["sm", "md", "lg"] as const).map((size): Row => ({
      group: "display",
      component: "kbd",
      variant,
      size,
      file: `${C}/kbd.tsx`,
      render: () => (
        <Kbd variant={variant} size={size}>
          K
        </Kbd>
      ),
    })),
  ),
  {
    group: "display",
    component: "separator",
    file: `${C}/separator.tsx`,
    render: () => <Separator className="w-32" />,
  },
  {
    group: "display",
    component: "skeleton",
    file: `${C}/skeleton.tsx`,
    render: () => <Skeleton className="h-8 w-32" />,
  },
  {
    group: "display",
    component: "tooltip",
    opens: "button",
    hover: true,
    popup: ".ok-popup",
    file: `${C}/tooltip.tsx`,
    render: () => (
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>Hover</TooltipTrigger>
        <TooltipContent>Tip</TooltipContent>
      </Tooltip>
    ),
  },
];
