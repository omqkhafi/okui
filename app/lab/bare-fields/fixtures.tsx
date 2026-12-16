// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import { ColorPicker, ColorPickerInput } from "@/components/okui/color-picker";
import { Command, CommandInput, CommandItem, CommandList } from "@/components/okui/command";
import { DateInput, TimeInput } from "@/components/okui/date-input";
import { DatePicker } from "@/components/okui/date-picker";
import { ExpandingSearch } from "@/components/okui/expanding-search";
import { InlineEdit } from "@/components/okui/inline-edit";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";
import { MentionInput } from "@/components/okui/mention-input";
import { NumberInput } from "@/components/okui/number-input";
import { PasswordInput } from "@/components/okui/password-input";
import { PhoneInput } from "@/components/okui/phone-input";
import { RichTextEditor } from "@/components/okui/rich-text-editor";
import { ScrubInput } from "@/components/okui/scrub-input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { TagInput } from "@/components/okui/tag-input";
import { Textarea } from "@/components/okui/textarea";

// Every text field in its `bare` variant, three ways: with nothing added (the caret is the only
// mark), with `focusLine` and with `focusRing`. tests/e2e/bare-fields.e2e.ts measures them: a bare
// field shows no edge, fill, radius or side padding in any state, and a mark only when asked for.
// Each cell is `data-bare="<field>"` with `data-mode="plain | line | ring"`.

type Mode = "plain" | "line" | "ring";
const MODES: readonly Mode[] = ["plain", "line", "ring"];
const MODE_PROPS: Record<Mode, { focusLine?: boolean; focusRing?: boolean }> = {
  plain: {},
  line: { focusLine: true },
  ring: { focusRing: true },
};

const PEOPLE = [
  { value: "maya", label: "Maya Chen", description: "Design lead" },
  { value: "theo", label: "Theo Park", description: "Engineer" },
];

// One field, drawn once for each mode. `label` names the cell and the control.
const FIELDS: Record<string, (mode: Mode, label: string) => ReactNode> = {
  input: (m, label) => (
    <Input variant="bare" aria-label={label} placeholder="Text" {...MODE_PROPS[m]} />
  ),
  "input-filled": (m, label) => (
    <Input variant="bare" aria-label={label} defaultValue="Filled" {...MODE_PROPS[m]} />
  ),
  "input-clearable": (m, label) => (
    <Input variant="bare" aria-label={label} clearable defaultValue="Clear" {...MODE_PROPS[m]} />
  ),
  "input-search": (m, label) => (
    <Input variant="bare" aria-label={label} type="search" {...MODE_PROPS[m]} />
  ),
  "input-email": (m, label) => (
    <Input variant="bare" aria-label={label} type="email" {...MODE_PROPS[m]} />
  ),
  "input-suggestions": (m, label) => (
    <Input
      variant="bare"
      aria-label={label}
      suggestions={["Cairo", "Dubai", "Doha"]}
      {...MODE_PROPS[m]}
    />
  ),
  textarea: (m, label) => (
    <Textarea variant="bare" aria-label={label} placeholder="Notes" {...MODE_PROPS[m]} />
  ),
  "input-group": (m, label) => (
    <InputGroup variant="bare" {...MODE_PROPS[m]}>
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput aria-label={label} placeholder="example.com" />
    </InputGroup>
  ),
  "number-input": (m, label) => (
    <NumberInput variant="bare" aria-label={label} defaultValue={3} {...MODE_PROPS[m]} />
  ),
  "password-input": (m, label) => (
    <PasswordInput variant="bare" aria-label={label} {...MODE_PROPS[m]} />
  ),
  "phone-input": (m, label) => <PhoneInput variant="bare" aria-label={label} {...MODE_PROPS[m]} />,
  "tag-input": (m, label) => (
    <TagInput variant="bare" aria-label={label} defaultValue={["design"]} {...MODE_PROPS[m]} />
  ),
  "mention-input": (m, label) => (
    <MentionInput
      variant="bare"
      aria-label={label}
      placeholder="Comment"
      triggers={[{ char: "@", type: "person", items: PEOPLE }]}
      {...MODE_PROPS[m]}
    />
  ),
  "inline-edit": (m, label) => (
    <InlineEdit variant="bare" label={label} defaultValue="Atlas" {...MODE_PROPS[m]} />
  ),
  "expanding-search": (m, label) => (
    <ExpandingSearch
      variant="bare"
      label={label}
      items={[{ id: "a", title: "Alpha" }]}
      defaultOpen
      {...MODE_PROPS[m]}
    />
  ),
  "date-input": (m, label) => <DateInput variant="bare" aria-label={label} {...MODE_PROPS[m]} />,
  "time-input": (m, label) => <TimeInput variant="bare" aria-label={label} {...MODE_PROPS[m]} />,
  "date-picker": (m, label) => <DatePicker variant="bare" aria-label={label} {...MODE_PROPS[m]} />,
  select: (m, label) => (
    <Select variant="bare" placeholder="Role" {...MODE_PROPS[m]}>
      <SelectTrigger aria-label={label} />
      <SelectContent>
        <SelectItem value="viewer">Viewer</SelectItem>
      </SelectContent>
    </Select>
  ),
  combobox: (m, label) => (
    <Select variant="bare" combobox placeholder="Role" {...MODE_PROPS[m]}>
      <SelectTrigger aria-label={label} />
      <SelectContent>
        <SelectItem value="viewer">Viewer</SelectItem>
      </SelectContent>
    </Select>
  ),
  "scrub-input": (m, label) => (
    <ScrubInput variant="bare" label={label} defaultValue={50} {...MODE_PROPS[m]} />
  ),
  command: (m, label) => (
    <Command variant="bare" {...MODE_PROPS[m]}>
      <CommandInput aria-label={label} />
      <CommandList>
        <CommandItem value="a">Alpha</CommandItem>
      </CommandList>
    </Command>
  ),
  "rich-text-editor": (m, label) => (
    <RichTextEditor
      variant="bare"
      aria-label={label}
      defaultValue="<p>Notes</p>"
      {...MODE_PROPS[m]}
    />
  ),
  "color-picker": (m, label) => (
    <ColorPicker variant="bare" aria-label={label} {...MODE_PROPS[m]}>
      <ColorPickerInput aria-label={`${label} value`} variant="bare" {...MODE_PROPS[m]} />
    </ColorPicker>
  ),
};

export function Fixtures() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Bare field fixtures</h1>
      {Object.entries(FIELDS).map(([name, draw]) => (
        <section key={name} className="flex flex-col gap-2">
          <h2 className="text-xs text-muted-foreground">{name}</h2>
          {MODES.map((mode) => (
            <div key={mode} data-bare={name} data-mode={mode} className="w-80">
              {draw(mode, `${name} ${mode}`)}
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
