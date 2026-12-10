// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { CodeInput } from "../../registry/okui/components/code-input";
import { ColorPicker } from "../../registry/okui/components/color-picker";
import { DateInput, TimeInput } from "../../registry/okui/components/date-input";
import { Command, CommandInput } from "../../registry/okui/components/command";
import { DatePicker } from "../../registry/okui/components/date-picker";
import { FileDropzone } from "../../registry/okui/components/file-dropzone";
import { ExpandingSearch } from "../../registry/okui/components/expanding-search";
import { Input, InputGroup } from "../../registry/okui/components/input";
import {
  Pagination,
  PaginationGoto,
  PaginationPageSize,
} from "../../registry/okui/components/pagination";
import { MorphSelect } from "../../registry/okui/components/morph-select";
import { ScrubInput } from "../../registry/okui/components/scrub-input";
import { Select, SelectTrigger } from "../../registry/okui/components/select";
import { Segmented, SegmentedItem } from "../../registry/okui/components/segmented";
import { RichTextEditor } from "../../registry/okui/components/rich-text-editor";
import { MentionInput } from "../../registry/okui/components/mention-input";
import { TagInput } from "../../registry/okui/components/tag-input";
import { TriggerMenu, TriggerMenuInput } from "../../registry/okui/components/trigger-menu";
import { Textarea } from "../../registry/okui/components/textarea";
import { InlineEdit } from "../../registry/okui/components/inline-edit";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";

const HALO = "outline:var(--ok-ring-width)";

// Every field takes the same two options, with the same names and the same defaults: no halo, and
// the `outline` variant. One list, so a new field cannot be added without them.
const FIELDS: Record<string, (props: Record<string, unknown>) => React.ReactElement> = {
  Input: (p) => <Input aria-label="x" {...p} />,
  Textarea: (p) => <Textarea aria-label="x" {...p} />,
  InlineEdit: (p) => <InlineEdit label="x" defaultValue="a" defaultEditing {...p} />,
  InputGroup: (p) => <InputGroup {...p} />,
  Command: (p) => (
    <Command {...p}>
      <CommandInput aria-label="x" />
    </Command>
  ),
  TriggerMenu: (p) => (
    <TriggerMenu triggers={[{ char: "@", items: ["a"] }]} {...p}>
      <TriggerMenuInput aria-label="x" />
    </TriggerMenu>
  ),
  MentionInput: (p) => (
    <MentionInput aria-label="x" triggers={[{ char: "@", type: "person", items: [] }]} {...p} />
  ),
  Select: (p) => (
    <Select items={[{ value: "a", label: "A" }]} {...p}>
      <SelectTrigger aria-label="x" />
    </Select>
  ),
  TagInput: (p) => <TagInput aria-label="x" defaultValue={["a"]} {...p} />,
  PaginationGoto: (p) => (
    <Pagination pageCount={9}>
  TagInput: (p) => <TagInput aria-label="x" defaultValue={["a"]} {...p} />,
  RichTextEditor: (p) => <RichTextEditor aria-label="x" {...p} />,
  MorphSelect: (p) => <MorphSelect label="x" items={[{ value: "a", label: "A" }]} {...p} />,
      <PaginationGoto {...p} />
    </Pagination>
  ),
  PaginationPageSize: (p) => (
    <Pagination total={99}>
      <PaginationPageSize {...p} />
    </Pagination>
  ),
  ExpandingSearch: (p) => <ExpandingSearch label="x" {...p} />,
  ScrubInput: (p) => <ScrubInput aria-label="x" label="x" {...p} />,
  MorphSelect: (p) => <MorphSelect label="x" items={[{ value: "a", label: "A" }]} {...p} />,
  DateInput: (p) => <DateInput aria-label="x" {...p} />,
  TimeInput: (p) => <TimeInput aria-label="x" {...p} />,
  DatePicker: (p) => <DatePicker aria-label="x" {...p} />,
  CodeInput: (p) => <CodeInput aria-label="x" {...p} />,
  FileDropzone: (p) => <FileDropzone aria-label="x" {...p} />,
  ColorPicker: (p) => <ColorPicker label="x" channels {...p} />,
  Segmented: (p) => (
    <Segmented aria-label="x" defaultValue="a" {...p}>
      <SegmentedItem value="a">A</SegmentedItem>
      <SegmentedItem value="b">B</SegmentedItem>
    </Segmented>
  ),
};

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

describe("every field has the same variant and focusRing options", () => {
  for (const [name, render] of Object.entries(FIELDS)) {
    test(`${name}: no halo unless focusRing is set`, () => {
      expect(html(render({}))).not.toContain(HALO);
      expect(html(render({ variant: "soft" }))).not.toContain(HALO);
    });
    test(`${name}: focusRing changes it, and a variant keeps working with it`, () => {
      expect(html(render({ focusRing: true }))).not.toBe(html(render({})));
      // Input and Textarea take the halo from the shared `ok-focus-field` utility, the rest write
      // it out: either way the quiet-focus class that hides it must be gone.
      expect(html(render({ focusRing: true, variant: "soft" }))).not.toContain(
        "focus-visible:outline-none!",
      );
    });
    // A soft field is a tint of the text color, so it shows on a page, a card or a popup alike: a
    // fixed token (`muted`, `secondary`) is the same as the surface it sits on in some themes.
    test(`${name}: soft is a tint of the foreground, not a fixed surface token`, () => {
      const soft = html(render({ variant: "soft" }));
      expect(soft).toContain("bg-foreground/8");
      expect(soft).not.toMatch(/(?<![:-])bg-(muted|secondary)(?![\w/-])/);
    });
    test(`${name}: soft and bare differ from outline`, () => {
      const outline = html(render({ variant: "outline" }));
      expect(html(render({ variant: "soft" }))).not.toBe(outline);
      expect(html(render({ variant: "bare" }))).not.toBe(outline);
    });
  }
});

describe("FieldLookProvider", () => {
  for (const [name, render] of Object.entries(FIELDS)) {
    test(`${name} follows the provider, and its own props win`, () => {
      const wrapped = (props: Record<string, unknown>, ring: boolean, variant: "soft" | "bare") =>
        html(
          <FieldLookProvider variant={variant} focusRing={ring}>
            {render(props)}
          </FieldLookProvider>,
        );
      expect(wrapped({}, true, "soft")).toBe(html(render({ focusRing: true, variant: "soft" })));
      expect(wrapped({ focusRing: false }, true, "soft")).toBe(
        html(render({ focusRing: false, variant: "soft" })),
      );
      expect(wrapped({ variant: "bare" }, false, "soft")).toBe(html(render({ variant: "bare" })));
    });
  }

  test("a provider inside another changes only what it names", () => {
    const inner = html(
      <FieldLookProvider variant="soft" focusRing>
        <FieldLookProvider variant="bare">
          <Input aria-label="x" />
        </FieldLookProvider>
      </FieldLookProvider>,
    );
    expect(inner).toBe(html(<Input aria-label="x" variant="bare" focusRing />));
  });
});

describe("the popup of a field follows its variant", () => {
  // The list of countries only exists while open, so its source is what is checked: it must read
  // the look of the field and draw each variant, as the popup of a Select does.
  test("PhoneInput's country list takes the variant of the field", () => {
    const source = readFileSync("registry/okui/components/phone-input.tsx", "utf8");
    expect(source).toMatch(/useFieldLook\(\{ variant: props\.variant \}\)/);
    expect(source).toMatch(/data-variant=\{variant\}/);
    for (const variant of ["outline", "soft", "bare"]) {
      expect(source).toMatch(new RegExp(`${variant}: "border-`));
    }
  });
});
