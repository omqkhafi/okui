// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { Calendar } from "../../registry/okui/components/calendar";
import { Card } from "../../registry/okui/components/card";
import {
  FieldLookProvider,
  SURFACE_DEPTH,
  SURFACE_LOOK,
} from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { root } from "./helpers/files";

const page = (node: React.ReactElement) =>
  renderToString(<MessagesProvider lang="en">{node}</MessagesProvider>);

describe("a raised surface follows the look", () => {
  test("soft has no edge and is set off by a shadow, bare has neither", () => {
    expect(SURFACE_LOOK.outline).toContain("border-border");
    expect(SURFACE_LOOK.soft).toContain("border-transparent");
    expect(SURFACE_LOOK.soft).toContain("shadow-md");
    expect(SURFACE_DEPTH.soft).toContain("shadow-md");
    expect(SURFACE_LOOK.bare).toContain("shadow-none");
    expect(SURFACE_LOOK.bare).toContain("bg-transparent");
  });

  test("a Card is the raised surface: a fill and `shadow-md`, no edge, and the look around it is not read", () => {
    const plain = page(<Card>x</Card>);
    expect(plain).toContain('data-variant="soft"');
    expect(plain).toContain("bg-card");
    expect(plain).toContain("shadow-md");
    // No edge is drawn (high contrast mode gets one back), and no other rung of the shadow scale.
    expect(plain).not.toMatch(/(^|[ "])border([ "]|$)/);
    expect(plain).toContain("forced-colors:border");
    expect(plain).not.toMatch(/shadow-(2xs|xs|sm|lg|xl|2xl)|inset-shadow|hover:shadow/);
    // A provider above it changes nothing: a Card has no look to take.
    for (const variant of ["outline", "soft", "bare"] as const) {
      const inside = page(
        <FieldLookProvider variant={variant} depth>
          <Card>x</Card>
        </FieldLookProvider>,
      );
      expect(inside).toBe(plain);
    }
  });

  test("a Card's own variants: muted is a fill of one step and no shadow, bare has no box", () => {
    const muted = page(<Card variant="muted">x</Card>);
    expect(muted).toContain('data-variant="muted"');
    expect(muted).toContain("bg-(--ok-fill-1)");
    expect(muted).not.toContain("shadow-md");
    const bare = page(<Card variant="bare">x</Card>);
    expect(bare).toContain('data-variant="bare"');
    expect(bare).toContain("bg-transparent");
    expect(bare).not.toContain("shadow-md");
  });

  test("a Card answers to the pointer with a wash, never a deeper shadow", () => {
    const interactive = page(<Card interactive>x</Card>);
    expect(interactive).toContain("ok-hover");
    expect(interactive).toContain("ok-press");
    expect(interactive).not.toContain("hover:shadow");
    expect(
      page(
        <Card variant="bare" interactive>
          x
        </Card>,
      ),
    ).not.toContain("ok-hover");
  });

  test("the style is flat: a Calendar is drawn with the lit edge of no look, even where `depth` is on", () => {
    const calendar = (depth?: boolean) =>
      page(
        <FieldLookProvider variant="soft" depth={depth}>
          <Calendar />
        </FieldLookProvider>,
      );
    expect(calendar()).not.toMatch(/shadow-xs|inset-shadow-lit/);
    expect(calendar(true)).toBe(calendar());
  });

  test("a Calendar is the same raised surface as a Card, and `bare` drops it", () => {
    const calendar = page(<Calendar />);
    expect(calendar).toContain("bg-card");
    expect(calendar).toContain("shadow-md");
    expect(calendar).toContain("p-(--ok-space-inset-md)");
    expect(calendar).not.toContain("border-border");
    const outside = page(<Calendar bare />);
    expect(outside).not.toContain("shadow-md");
    expect(outside).not.toContain("bg-card");
    // The look around it is not read: a provider changes nothing.
    const inside = page(
      <FieldLookProvider variant="bare">
        <Calendar />
      </FieldLookProvider>,
    );
    expect(inside).toBe(calendar);
  });

  test("Card and Calendar take no `look`, `variant` of a look or `depth`", () => {
    const sources = ["card.tsx", "calendar.tsx"].map((file) =>
      readFileSync(join(root, "registry/okui/components", file), "utf8"),
    );
    sources.push(readFileSync(join(root, "registry/okui/lib/calendar-system.tsx"), "utf8"));
    sources.push(readFileSync(join(root, "registry/okui/lib/calendar-look.tsx"), "utf8"));
    for (const source of sources) {
      expect(
        /useFieldLook|SURFACE_LOOK|SURFACE_DEPTH|FieldVariant|\blook\??:|\bdepth\b/.test(source),
      ).toBe(false);
    }
  });
});
