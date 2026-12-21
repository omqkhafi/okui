// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Badge } from "../../registry/okui/components/badge";
import { Button, ButtonGroup, buttonVariants } from "../../registry/okui/components/button";
import { EmailInput } from "../../registry/okui/components/email-input";
import { Input, InputGroup, InputGroupInput } from "../../registry/okui/components/input";
import { Textarea } from "../../registry/okui/components/textarea";
import { Toggle, ToggleGroup, toggleVariants } from "../../registry/okui/components/toggle";

const classes = (html: string) => /class="([^"]*)"/.exec(html)![1]!.split(" ");

describe("fullWidth: things that are as wide as their content opt in", () => {
  test("a Button is only as wide as its content until fullWidth", () => {
    expect(buttonVariants()).not.toContain("w-full");
    expect(buttonVariants({ fullWidth: true })).toContain("w-full");
    expect(classes(renderToStaticMarkup(<Button fullWidth>Go</Button>))).toContain("w-full");
    expect(classes(renderToStaticMarkup(<Button>Go</Button>))).not.toContain("w-full");
  });

  test("fullWidth is not passed to the element", () => {
    expect(renderToStaticMarkup(<Button fullWidth>Go</Button>)).not.toContain("fullwidth");
    expect(renderToStaticMarkup(<Badge fullWidth>1</Badge>)).not.toContain("fullwidth");
    expect(renderToStaticMarkup(<Toggle aria-label="a" fullWidth />)).not.toContain("fullwidth");
  });

  test("a ButtonGroup fills the width and its parts of a row share it", () => {
    const full = classes(renderToStaticMarkup(<ButtonGroup aria-label="x" fullWidth />));
    expect(full).toContain("w-full");
    expect(full).not.toContain("w-fit");
    expect(full.join(" ")).toContain("data-[orientation=horizontal]:*:flex-1");
    expect(classes(renderToStaticMarkup(<ButtonGroup aria-label="x" />))).toContain("w-fit");
  });

  test("Toggle, ToggleGroup and Badge take it too", () => {
    expect(toggleVariants({ fullWidth: true })).toContain("w-full");
    expect(toggleVariants()).not.toContain("w-full");
    const group = classes(renderToStaticMarkup(<ToggleGroup aria-label="x" fullWidth />));
    expect(group).toContain("w-full");
    expect(group).not.toContain("w-fit");
    expect(classes(renderToStaticMarkup(<Badge fullWidth>1</Badge>))).toContain("w-full");
    expect(classes(renderToStaticMarkup(<Badge>1</Badge>))).not.toContain("w-full");
  });
});

describe("fullWidth: fields have their natural width until fullWidth", () => {
  test("Input, Textarea, an email Input and InputGroup", () => {
    expect(classes(renderToStaticMarkup(<Input aria-label="x" />))).not.toContain("w-full");
    expect(classes(renderToStaticMarkup(<Input aria-label="x" fullWidth />))).toContain("w-full");
    expect(classes(renderToStaticMarkup(<Textarea aria-label="x" />))).not.toContain("w-full");
    expect(classes(renderToStaticMarkup(<Textarea aria-label="x" fullWidth />))).toContain(
      "w-full",
    );
    expect(classes(renderToStaticMarkup(<EmailInput aria-label="x" />))).not.toContain("w-full");
    expect(classes(renderToStaticMarkup(<EmailInput aria-label="x" fullWidth />))).toContain(
      "w-full",
    );
    const group = (fullWidth: boolean) =>
      classes(
        renderToStaticMarkup(
          <InputGroup fullWidth={fullWidth}>
            <InputGroupInput aria-label="x" />
          </InputGroup>,
        ),
      );
    expect(group(true)).toContain("w-full");
    expect(group(false)).not.toContain("w-full");
    expect(group(false)).toContain("inline-flex");
  });
});
