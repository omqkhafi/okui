// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { CodeInput } from "../../registry/okui/components/code-input";
import { ColorPicker } from "../../registry/okui/components/color-picker";
import { DateInput, TimeInput } from "../../registry/okui/components/date-input";
import { DatePicker } from "../../registry/okui/components/date-picker";
import { FileDropzone } from "../../registry/okui/components/file-dropzone";
import { InlineEdit } from "../../registry/okui/components/inline-edit";
import { ExpandingInput, Input, InputGroup } from "../../registry/okui/components/input";
import {
  Pagination,
  PaginationGoto,
  PaginationPageSize,
} from "../../registry/okui/components/pagination";
import { NumberInput } from "../../registry/okui/components/number-input";
import { EmailInput } from "../../registry/okui/components/email-input";
import { PasswordField } from "../../registry/okui/components/password-field";
import { SearchInput } from "../../registry/okui/components/search-input";
import { UrlInput } from "../../registry/okui/components/url-input";
import { PromptInput, PromptInputTextarea } from "../../registry/okui/components/prompt-input";
import { PhoneInput } from "../../registry/okui/components/phone-input";
import { MorphSelect } from "../../registry/okui/components/morph-select";
import { ScrubInput } from "../../registry/okui/components/scrub-input";
import { RichTextEditor } from "../../registry/okui/components/rich-text-editor";
import { Select, SelectTrigger } from "../../registry/okui/components/select";
import { MentionInput } from "../../registry/okui/components/mention-input";
import { TagInput } from "../../registry/okui/components/tag-input";
import { TriggerMenu, TriggerMenuInput } from "../../registry/okui/components/trigger-menu";
import { Textarea } from "../../registry/okui/components/textarea";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";

const HALO = "outline:var(--ok-ring-width)";

// Every field takes the same two options, with the same names and the same defaults: no halo, and
// the `soft` variant. One list, so a new field cannot be added without them.
const FIELDS: Record<string, (props: Record<string, unknown>) => React.ReactElement> = {
  Input: (p) => <Input aria-label="x" {...p} />,
  Textarea: (p) => <Textarea aria-label="x" {...p} />,
  InlineEdit: (p) => <InlineEdit label="x" defaultValue="a" defaultEditing {...p} />,
  InputGroup: (p) => <InputGroup {...p} />,
  PromptInput: (p) => (
    <PromptInput {...p}>
      <PromptInputTextarea />
    </PromptInput>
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
  RichTextEditor: (p) => <RichTextEditor aria-label="x" {...p} />,
  MorphSelect: (p) => <MorphSelect label="x" items={[{ value: "a", label: "A" }]} {...p} />,
  PaginationGoto: (p) => (
    <Pagination pageCount={9}>
      <PaginationGoto {...p} />
    </Pagination>
  ),
  PaginationPageSize: (p) => (
    <Pagination total={99}>
      <PaginationPageSize {...p} />
    </Pagination>
  ),
  NumberInput: (p) => <NumberInput aria-label="x" {...p} />,
  EmailInput: (p) => <EmailInput aria-label="x" {...p} />,
  SearchInput: (p) => <SearchInput aria-label="x" {...p} />,
  UrlInput: (p) => <UrlInput aria-label="x" {...p} />,
  PasswordField: (p) => <PasswordField aria-label="x" {...p} />,
  PhoneInput: (p) => <PhoneInput aria-label="x" {...p} />,
  ScrubInput: (p) => <ScrubInput aria-label="x" label="x" {...p} />,
  "Input expanding": (p) => (
    <ExpandingInput>
      <Input aria-label="x" {...p} />
    </ExpandingInput>
  ),
  DateInput: (p) => <DateInput aria-label="x" {...p} />,
  TimeInput: (p) => <TimeInput aria-label="x" {...p} />,
  DatePicker: (p) => <DatePicker aria-label="x" {...p} />,
  CodeInput: (p) => <CodeInput aria-label="x" {...p} />,
  FileDropzone: (p) => <FileDropzone aria-label="x" {...p} />,
  ColorPicker: (p) => <ColorPicker label="x" channels {...p} />,
};

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

// The fields that moved to the flat style: Input, Textarea, Input group, and what is built on them.
// Their soft fill is the sunken surface. The others still take a `muted` fill, and have the same two variants.
const FLAT = new Set([
  "Input",
  "Textarea",
  "InputGroup",
  "PromptInput",
  "TriggerMenu",
  "PaginationGoto",
  "NumberInput",
  "EmailInput",
  "SearchInput",
  "UrlInput",
  "PasswordField",
  "PhoneInput",
  "ScrubInput",
  "DateInput",
  "TimeInput",
  "CodeInput",
  "InlineEdit",
  "RichTextEditor",
  "ColorPicker",
  "Select",
  "MorphSelect",
  "TagInput",
  "MentionInput",
  "DatePicker",
  "PaginationPageSize",
  "Input expanding",
]);

describe("every field has the same variant and focusRing options", () => {
  for (const [name, render] of Object.entries(FIELDS)) {
    test(`${name}: no halo unless focusRing is set`, () => {
      expect(html(render({}))).not.toContain(HALO);
      expect(html(render({ variant: "soft" }))).not.toContain(HALO);
    });
    test(`${name}: focusRing changes it, and a variant keeps working with it`, () => {
      expect(html(render({ focusRing: true }))).not.toBe(html(render({})));
      // The halo is written out by the look's map: the class that hides it must be gone.
      expect(html(render({ focusRing: true, variant: "soft" }))).not.toContain(
        "focus-visible:outline-none!",
      );
    });
    // A soft field is a solid surface (`muted`), not a see-through tint, so a patterned page, an image or a gradient behind it never
    // shows through the fill. A flat field reads it as the sunken surface, which is `muted`.
    test(`${name}: soft is a solid fill, not a see-through tint`, () => {
      const soft = html(render({ variant: "soft" }));
      if (FLAT.has(name)) expect(soft).toContain("bg-(--ok-fill-2)");
      else expect(soft).toContain("bg-muted");
      expect(soft).not.toContain("bg-foreground/8");
    });
    if (FLAT.has(name)) {
      test(`${name}: soft and bare differ, and there is no outline`, () => {
        expect(html(render({ variant: "soft" }))).not.toBe(html(render({ variant: "bare" })));
        // The three that are a box themselves draw no edge: the fill is all there is, and a border
        // comes back only under forced colors.
        if (["Input", "Textarea", "InputGroup"].includes(name)) {
          const soft = html(render({ variant: "soft" }));
          expect(soft).not.toMatch(/(^|[ "])border(-(?!transparent)[^ "]+)?[ "]/);
          expect(soft).not.toMatch(/(^|[ "])(inset-)?shadow-(xs|sm|md|lg|lit)/);
        }
      });
    } else {
      test(`${name}: soft and bare differ`, () => {
        expect(html(render({ variant: "soft" }))).not.toBe(html(render({ variant: "bare" })));
      });
    }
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

describe("the popup of a field is flat", () => {
  // The list of countries only exists while open, so its source is what is checked: it is the
  // float surface at the overlay level, with no look of its own.
  test("PhoneInput's country list has no look of its own", () => {
    const source = readFileSync("registry/okui/components/phone-input.tsx", "utf8");
    expect(source).not.toContain("useFieldLook");
    expect(source).not.toContain("POPUP_LOOK");
    expect(source).toContain("bg-(--ok-surface-float)");
    expect(source).not.toContain("border-(--ok-edge-overlay)");
  });
});
