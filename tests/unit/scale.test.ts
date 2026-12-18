// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  allUses,
  listed,
  overAllowance,
  ratchet,
  SCALE_RULES,
  scaleFindings,
  usesOf,
} from "./helpers/design-rules";

// The scale rules of docs/design-system.md: a raw utility where the system has a token or a step.
//   duration      `duration-200`, `duration-[400ms]`            rule 9: --ok-dur-*
//   ease          `ease-out`, `ease-in-out`, `ease-linear`, `ease-[…]`   rule 9: --ok-ease-*
//   z-index       `z-10`, `z-[50]`                              rule 10: --ok-z-*
//   opacity       `opacity-40`, `opacity-60`                    rule 8: --ok-disabled-opacity
//   radius        `rounded`, `rounded-sm`, `-md`, `-lg`, also on one side or corner (`rounded-s-md`)
//                                                               rule 11: radius tokens, rounded-inner
//   shadow        `shadow`, `-2xs`, `-xs`, `-sm`, `-2xl`, `-inset`, `-pressed`, `shadow-[…]`
//                                                               rule 6: shadow-md, -lg, -xl
//   text-size     `text-[13px]`                                 rule 12: the type scale
//   leading       `leading-[1.4]`                               rule 12: the step's leading, ok-text
//   control-height `h-6` to `h-12`                              rule 2: the control bundle
// `duration-0` is not a duration: under motion-reduce it takes the motion away. A bracket value that
// rule 1 allows (a calc() of tokens) is not raw, so `z-[calc(100-var(--toast-index))]` passes.
//
// PROVES: a shipped TypeScript file has no more of each of these utilities than ALLOWED lists, and a
// use that is new in a file fails with the line and the token to use instead.
// CANNOT PROVE: that `h-8` is on a control (the reader cannot tell a control from a part, so every
// `h-6` to `h-12` counts, which is why the list holds layout parts as well); that a token is the right
// one; anything about a class built at run time. `shadow` and `rounded` alone in a string are words
// ("rounded" is an icon family), not classes, and are skipped.

const REASON = {
  zIndex:
    "A z-index local to one component's own stack: a focused part raised over its neighbours in a group, a layer of a composite control, the tiers of Float Button. --ok-z-raised is 1 where these write 10, so a swap means re-checking every stack in the file, not a find and replace (rule 10).",
  opacity:
    "opacity-60 on a busy trigger (`aria-busy`). It is not a disabled state, so --ok-disabled-opacity (0.5) would say something else; the busy state needs a token of its own (rule 8).",
  shadow:
    "A shadow that is not a rung and is not meant to be one: an inset line without blur (the focus line of a bare field, `focusLine`), whose width and color are the mark itself.",
  textSize:
    "A raw font size in a class: `text-[length:inherit]` in Attachment and Inline edit, `0.9em` and `0.75em` in the Rich text editor's code and footnotes. The type scale has no step relative to the line around the text (rule 12).",
  leading:
    "`leading-[inherit]` in Inline edit: the text takes the line height of the line it replaces, so the line never jumps when editing starts. It goes with its `text-[length:inherit]` (rule 12).",
};

const ALLOWED = [
  ...listed("text-size", REASON.textSize, {
    "components/attachment.tsx": 1,
    "components/inline-edit.tsx": 2,
    "components/rich-text-editor.tsx": 3,
  }),
  // Inline code is `0.9em` of the text around it, wherever it stands: a tool's name, a command, a path
  // in a review, a span in a reply. One size for all of them, and it has to be relative to the line.
  ...listed(
    "text-size",
    "Inline code is `0.9em` of the text around it, in a title, a line or a paragraph, and a link takes the size of its sentence (`inherit`); the type scale has no relative step.",
    {
      "components/confirmation.tsx": 2,
      "components/diff-review.tsx": 1,
      "components/markdown.tsx": 2,
      "components/terminal.tsx": 1,
      "components/tool.tsx": 1,
    },
  ),
  ...listed(
    "text-size",
    "The `inherit` size of a cap sets its text to `0.8em` of the text around it, so one cap suits a button, a menu and a paragraph; the type scale has no relative step.",
    {
      "components/kbd.tsx": 1,
    },
  ),
  ...listed("shadow", REASON.shadow, {
    "lib/control.ts": 8,
  }),
  ...listed(
    "shadow",
    "The edge of a swatch, `0 0 0 1px` and a hairline in black, which has to show on any color a person picks; no rung and no role does that (named in tests/unit/shadows.test.ts).",
    { "components/color-picker.tsx": 1 },
  ),
  ...listed(
    "shadow",
    "`shadow-sm` on the handle of the secondary variant, which is a card-colored fill on a wash of its own color. A flat control has no shadow, so the handle needs a fill step that reads on its trail: a redesign of the variant, not a token swap.",
    { "components/slide-button.tsx": 1 },
  ),
  ...listed("z-index", REASON.zIndex, {
    "components/button.tsx": 2,
    "components/date-picker.tsx": 2,
    "components/float-button.tsx": 3,
    "components/morph-select.tsx": 3,
    "components/select.tsx": 1,
    "components/tag-input.tsx": 1,
    "components/toggle.tsx": 1,
    "components/toolbar.tsx": 1,
  }),
  ...listed(
    "ease",
    "The stepped thumb's bar overshoots on a press and settles back, a back-out curve (`cubic-bezier(0.34,1.56,0.64,1)`) that none of the three curves has: --ok-ease-out never passes its end value.",
    { "components/slider-styles.tsx": 1 },
  ),
  ...listed(
    "ease",
    "`ease-linear` is for constant motion. The fill of a hold runs at one speed from the press to the end of `--ok-hold-ms`, so the person reads the time left from how far it is; an eased fill would lie about it.",
    { "components/hold-button.tsx": 1 },
  ),
  ...listed("leading", REASON.leading, {
    "components/inline-edit.tsx": 1,
  }),
  ...listed(
    "leading",
    "A link inside a sentence takes the line height of the sentence (`inherit`), so it never makes the line taller.",
    {
      "components/markdown.tsx": 1,
    },
  ),
  ...listed("opacity", REASON.opacity, {
    "components/trigger-menu.tsx": 1,
  }),
  ...listed(
    "shadow",
    "Not a class: `shadow` is a variable of the fold shader's GLSL source, which the reader sees as a token because the string holds several words.",
    { "lib/voice-renderer.ts": 2 },
  ),
];

const uses = allUses();

describe("the reader", () => {
  const found = (classes: string) =>
    scaleFindings(usesOf(`const a = "${classes}";`)).map((f) => f.rule);

  test("catches each raw utility", () => {
    expect(found("text-[13px]")).toEqual(["text-size"]);
    expect(found("leading-[1.4]")).toEqual(["leading"]);
    expect(found("duration-200 hover:duration-[400ms]")).toEqual(["duration", "duration"]);
    expect(
      found("ease-out ease-in ease-in-out ease-linear ease-[cubic-bezier(0.1,0.2,0.3,0.4)]"),
    ).toEqual(["ease", "ease", "ease", "ease", "ease"]);
    expect(found("z-10 -z-10 z-[50]")).toEqual(["z-index", "z-index", "z-index"]);
    expect(found("opacity-40 disabled:opacity-60")).toEqual(["opacity", "opacity"]);
    expect(found("rounded rounded-sm rounded-md rounded-lg rounded-s-md")).toHaveLength(5);
    expect(found("shadow shadow-sm shadow-xs shadow-2xl shadow-[0_0_0_1px_red]")).toHaveLength(5);
    expect(found("h-6 h-8 h-12 hover:h-10")).toHaveLength(4);
  });

  test("allows the scale", () => {
    expect(
      found(
        "duration-(--ok-dur-hover) ease-(--ok-ease-out) z-(--ok-z-popup) opacity-(--ok-disabled-opacity) " +
          "opacity-50 rounded-(--ok-radius-control) rounded-inner rounded-full shadow-md shadow-lg shadow-xl " +
          "shadow-none shadow-foreground/10 text-sm text-(length:--ok-control-md-text) " +
          "leading-(--ok-control-md-leading) h-(--ok-control-md) h-5 h-14 motion-reduce:duration-0 " +
          "z-[calc(100-var(--toast-index,0))] forced-colors:text-[HighlightText]",
      ),
    ).toEqual([]);
  });

  test("a lone word is not a class", () => {
    expect(found("rounded")).toEqual([]);
    expect(found("shadow")).toEqual([]);
    expect(found("rounded flex")).toEqual(["radius"]);
  });

  test("a new text-[13px] in a component fails, with the step to use instead", () => {
    const fixture = usesOf(
      `export const Part = () => <span className="text-[13px] flex" />;`,
      "components/button.tsx",
    );
    // The shipped tree as it is passes; with the fixture added, the one new use is over the list.
    expect(overAllowance(scaleFindings(uses), ALLOWED)).toEqual([]);
    const over = overAllowance([...scaleFindings(uses), ...scaleFindings(fixture)], ALLOWED);
    expect(over).toHaveLength(1);
    expect(over[0]).toContain("text-size components/button.tsx:");
    expect(over[0]).toContain("text-[13px] (rule 12: use a step of the type scale)");
  });

  test("every rule names its rule of the document and a fix to name", () => {
    for (const rule of SCALE_RULES) {
      expect(rule.designRule).toBeGreaterThan(0);
      expect(rule.fix.length).toBeGreaterThan(5);
    }
  });
});

describe("shipped source", () => {
  ratchet(
    scaleFindings(uses),
    ALLOWED,
    SCALE_RULES.map((rule) => rule.rule),
  );
});
