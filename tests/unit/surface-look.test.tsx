// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToString } from "react-dom/server";

import { Calendar } from "../../registry/okui/components/calendar";
import { Card } from "../../registry/okui/components/card";
import {
  FieldLookProvider,
  SURFACE_DEPTH,
  SURFACE_LOOK,
} from "../../registry/okui/hooks/use-field-look";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";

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

  test("a Card takes the look of the provider unless it names its own variant", () => {
    const plain = page(<Card>x</Card>);
    expect(plain).toContain('data-variant="soft"');
    expect(plain).toContain("border-transparent");
    expect(plain).toContain("shadow-md");
    const soft = page(
      <FieldLookProvider variant="soft">
        <Card>x</Card>
      </FieldLookProvider>,
    );
    expect(soft).toContain('data-variant="soft"');
    expect(soft).toContain("border-transparent");
    expect(soft).toContain("shadow-md");
    const bare = page(
      <FieldLookProvider variant="bare">
        <Card>x</Card>
      </FieldLookProvider>,
    );
    expect(bare).toContain('data-variant="bare"');
    const own = page(
      <FieldLookProvider variant="soft">
        <Card variant="outline">x</Card>
      </FieldLookProvider>,
    );
    expect(own).toContain('data-variant="outline"');
  });

  test("the style is flat: the lit edge is drawn only where `depth` asks for it", () => {
    const card = (variant: "outline" | "soft", depth?: boolean) =>
      page(
        <FieldLookProvider variant={variant} depth={depth}>
          <Calendar />
        </FieldLookProvider>,
      );
    expect(card("soft")).not.toContain("inset-shadow-lit");
    expect(card("outline")).not.toMatch(/shadow-xs|inset-shadow-lit/);
    expect(card("outline", true)).toContain("inset-shadow-lit-bordered");
    expect(card("soft", true)).toContain("inset-shadow-lit");
  });

  test("a Calendar card follows the look, and an explicit variant wins", () => {
    const outline = page(<Calendar variant="outline" />);
    expect(outline).toContain("border-border");
    const soft = page(
      <FieldLookProvider variant="soft">
        <Calendar />
      </FieldLookProvider>,
    );
    expect(soft).not.toContain("border-border");
    expect(soft).toContain("shadow-md");
    const own = page(
      <FieldLookProvider variant="soft">
        <Calendar variant="outline" />
      </FieldLookProvider>,
    );
    expect(own).toContain("border-border");
  });
});
