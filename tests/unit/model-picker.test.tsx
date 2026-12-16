// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ModelPicker, type ModelOption } from "../../registry/okui/components/model-picker";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const MODELS: ModelOption[] = [
  { id: "a", name: "Atlas Large", provider: "Atlas", badges: ["Vision", "200K"] },
  { id: "b", name: "Atlas Small", provider: "Atlas" },
  { id: "c", name: "Borealis 2", provider: "Borealis", disabled: true },
];

describe("ModelPicker", () => {
  test("is a button with the chosen model's name", () => {
    const out = html(<ModelPicker models={MODELS} defaultValue="b" />);
    expect(out).toMatch(/<button/);
    expect(out).toContain("Atlas Small");
    expect(out).toContain(`aria-label="${en.modelPicker.label("Atlas Small")}"`);
    expect(out).toContain('data-slot="model-picker"');
  });

  test("a controlled value wins over the default", () => {
    const out = html(<ModelPicker models={MODELS} value="a" defaultValue="b" />);
    expect(out).toContain("Atlas Large");
    expect(out).not.toContain("Atlas Small");
  });

  test("with no choice, or one that is not in the list, it asks to choose", () => {
    const none = html(<ModelPicker models={MODELS} />);
    expect(none).toContain(en.modelPicker.choose);
    expect(none).toContain(`aria-label="${en.modelPicker.choose}"`);
    expect(html(<ModelPicker models={MODELS} value="zzz" />)).toContain(en.modelPicker.choose);
  });

  test("the name is the button's label, the visible name stays readable, and it can be turned off", () => {
    const out = html(<ModelPicker models={MODELS} defaultValue="a" disabled />);
    expect(out).toContain(`aria-label="${en.modelPicker.label("Atlas Large")}"`);
    expect(out).not.toMatch(/<span[^>]*aria-hidden[^>]*>Atlas Large/);
    expect(out).toMatch(/ disabled=""/);
  });

  test("the button takes the size of a field, 28px by default", () => {
    expect(html(<ModelPicker models={MODELS} />)).toContain("h-(--ok-control-sm)");
    for (const [size, token] of [
      ["xs", "xs"],
      ["default", "md"],
      ["lg", "lg"],
      ["xl", "xl"],
      ["2xl", "2xl"],
    ] as const) {
      expect(html(<ModelPicker models={MODELS} size={size} />)).toContain(
        `h-(--ok-control-${token})`,
      );
    }
  });

  test("the button is not marked for a person to confirm", () => {
    expect(html(<ModelPicker models={MODELS} defaultValue="a" />)).not.toContain(
      "data-agent-confirm",
    );
  });

  test("uses logical classes only", () => {
    const out = html(<ModelPicker models={MODELS} defaultValue="a" efforts={["low", "high"]} />);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});

describe("messages", () => {
  test("both languages say every part", () => {
    expect(en.modelPicker.label("X")).toBe("Model: X");
    expect(ar.modelPicker.label("X")).toContain("X");
    for (const key of ["choose", "search", "effort", "selected"] as const) {
      expect(ar.modelPicker[key]).toMatch(/[؀-ۿ]/);
    }
    for (const key of ["minimal", "low", "medium", "high", "max"] as const) {
      expect(ar.modelPicker.efforts[key]).toMatch(/[؀-ۿ]/);
    }
  });
});
