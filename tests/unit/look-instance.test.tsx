// SPDX-License-Identifier: Apache-2.0
// A page has a base look (`FieldLookProvider`), and any one component may take its own. Everything
// an instance draws (rest, focus mark, depth, and the popup it opens) comes from the look it
// resolves for itself: its own prop, then the nearest provider, then the default. No rule reads the
// look of an ancestor.
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "../../registry/okui/components/button";
import { Dialog, DialogContent, DialogTitle } from "../../registry/okui/components/dialog";
import { Input } from "../../registry/okui/components/input";
import { Popover, PopoverContent, PopoverTrigger } from "../../registry/okui/components/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../registry/okui/components/select";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { BOX_DEPTH, CONTROL_FOCUS, CONTROL_FOCUS_EDGED } from "../../registry/okui/lib/look-maps";

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

/** The class lists of every element, in document order: ids and other attributes do not matter. */
const classes = (markup: string) => [...markup.matchAll(/class="([^"]*)"/g)].map((m) => m[1]!);

const inSoft = (element: React.ReactElement) =>
  html(<FieldLookProvider variant="soft">{element}</FieldLookProvider>);

describe("a field with its own variant inside a page look", () => {
  test("a bare Input is drawn as it is alone, and a default one as a soft Input", () => {
    const own = classes(inSoft(<Input aria-label="x" variant="bare" />));
    expect(own).toEqual(classes(html(<Input aria-label="x" variant="bare" />)));
    const inherited = classes(inSoft(<Input aria-label="x" />));
    expect(inherited).toEqual(classes(html(<Input aria-label="x" variant="soft" />)));
    expect(own).not.toEqual(inherited);
  });

  test("the resting fill and the focus mark are each its own, and a field is flat", () => {
    const soft = inSoft(<Input aria-label="x" />);
    const bare = inSoft(<Input aria-label="x" variant="bare" />);
    // A field is flat in every look: depth goes to what is raised (see the Button below).
    expect(soft).not.toMatch(/(^|[ "])(inset-)?shadow-(xs|sm|md|lg|lit)/);
    // The mark of a soft field is a ring off its surface, a bare one's is a line under it.
    expect(soft).toContain("focus-visible:outline-offset-2");
    expect(soft).not.toContain("focus-visible:shadow-[inset_0_-1px_0_0_var(--ok-mark)]");
    expect(bare).toContain("focus-visible:shadow-[inset_0_-1px_0_0_var(--ok-mark)]");
    expect(bare).not.toContain("focus-visible:outline-offset-2");
  });
});

describe("a Button with its own look inside a page look", () => {
  const outline = (props: Record<string, unknown> = {}) => (
    <Button variant="outline" {...props}>
      Go
    </Button>
  );

  test("an outline Button follows the page, and one with look=bare draws as a bare one", () => {
    expect(classes(inSoft(outline()))).toEqual(classes(html(outline({ look: "soft" }))));
    expect(classes(inSoft(outline({ look: "bare" })))).toEqual(
      classes(html(outline({ look: "bare" }))),
    );
    expect(classes(inSoft(outline({ look: "bare" })))).not.toEqual(classes(inSoft(outline())));
  });

  test("each has its own focus mark and its own depth", () => {
    const soft = inSoft(outline());
    const bare = inSoft(outline({ look: "bare" }));
    expect(soft).toContain(CONTROL_FOCUS_EDGED.soft);
    expect(soft).toContain(BOX_DEPTH.soft.split(" ")[0]!);
    expect(bare).toContain(CONTROL_FOCUS_EDGED.bare);
    expect(bare).not.toContain(CONTROL_FOCUS_EDGED.soft);
    expect(bare).not.toContain(BOX_DEPTH.soft.split(" ")[0]!);
    // `depth` on its own turns the stack off or on for this one.
    expect(inSoft(outline({ depth: false }))).not.toContain(BOX_DEPTH.soft.split(" ")[0]!);
  });

  test("a Button that is not outline takes the mark of its look", () => {
    expect(inSoft(<Button>Go</Button>)).toContain(CONTROL_FOCUS.soft);
    expect(inSoft(<Button look="bare">Go</Button>)).toContain(CONTROL_FOCUS.bare);
  });

  test("the neighbours of an instance with its own look are unchanged", () => {
    const together = classes(
      inSoft(
        <>
          <Input aria-label="a" />
          <Button variant="outline" look="bare">
            Go
          </Button>
          <Input aria-label="b" variant="bare" />
          <Button variant="outline">Go</Button>
        </>,
      ),
    );
    const alone = [
      ...classes(inSoft(<Input aria-label="a" />)),
      ...classes(inSoft(outline({ look: "bare" }))),
      ...classes(inSoft(<Input aria-label="b" variant="bare" />)),
      ...classes(inSoft(outline())),
    ];
    expect(together).toEqual(alone);
  });
});

describe("what an instance opens follows its own look", () => {
  const select = (props: Record<string, unknown> = {}) => (
    <Select defaultOpen {...props}>
      <SelectTrigger aria-label="x" />
      <SelectContent>
        <SelectItem value="a">A</SelectItem>
      </SelectContent>
    </Select>
  );

  test("a Select with its own variant draws the field and its open list in that look", () => {
    const own = classes(inSoft(select({ variant: "bare" })));
    expect(own).toEqual(classes(html(select({ variant: "bare" }))));
    expect(own).not.toEqual(classes(inSoft(select())));
    expect(classes(inSoft(select()))).toEqual(classes(html(select({ variant: "soft" }))));
  });

  test("a Popover with look=bare keeps its panel off the page's soft look", () => {
    const popover = (props: Record<string, unknown> = {}) => (
      <Popover defaultOpen {...props}>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Hi</PopoverContent>
      </Popover>
    );
    expect(classes(inSoft(popover({ look: "bare" })))).toEqual(
      classes(html(popover({ look: "bare" }))),
    );
    expect(classes(inSoft(popover({ look: "bare" })))).not.toEqual(classes(inSoft(popover())));
    expect(classes(inSoft(popover()))).toEqual(classes(html(popover({ look: "soft" }))));
  });

  test("a Dialog with look=bare keeps its panel off the page's soft look", () => {
    const dialog = (props: Record<string, unknown> = {}) => (
      <Dialog defaultOpen {...props}>
        <DialogContent>
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>
    );
    expect(classes(inSoft(dialog({ look: "bare" })))).toEqual(
      classes(html(dialog({ look: "bare" }))),
    );
    expect(classes(inSoft(dialog({ look: "bare" })))).not.toEqual(classes(inSoft(dialog())));
  });
});

describe("no rule reads a look from an ancestor", () => {
  const root = "registry/okui";
  const files = ["components", "lib", "hooks", "styles"].flatMap((dir) =>
    readdirSync(`${root}/${dir}`)
      .filter((name) => /\.(tsx?|css)$/.test(name))
      .map((name) => `${root}/${dir}/${name}`),
  );

  test("the shipped source has no selector on the look of a page", () => {
    // The docs site marks its own page (`data-look-variant`, `data-look-depth`); shipped code never
    // reads those, nor a look-named class on an ancestor.
    const leaks = files.filter((file) =>
      /data-look-(variant|depth|ring)|\[data-look=|:has\(\[data-look|group-data-\[look/.test(
        readFileSync(file, "utf8"),
      ),
    );
    expect(leaks).toEqual([]);
  });
});
