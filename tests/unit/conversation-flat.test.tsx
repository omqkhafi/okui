// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { AgentStatus, type AgentPhase } from "../../registry/okui/components/agent-status";
import { Attachment, Attachments } from "../../registry/okui/components/attachment";
import { Context } from "../../registry/okui/components/context";
import { Message, MessageContent } from "../../registry/okui/components/message";
import {
  PromptInput,
  PromptInputAction,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
} from "../../registry/okui/components/prompt-input";
import { Suggestion, Suggestions } from "../../registry/okui/components/suggestions";
import { VoiceNote } from "../../registry/okui/components/voice-note";
import { Icon } from "../../registry/okui/components/icon";
import { ArrowUpIcon } from "../../registry/okui/lib/icons/arrow-up";

// The conversation components in the flat style: prompt input, message, message scroller, attachment,
// suggestions, question, voice, voice note, agent status and context. PROVES: the rules each of them
// was moved onto (one variant pair, the control ladder, one fill step, no shadow, no look). CANNOT
// PROVE: how any of it looks; `tests/e2e/geometry.e2e.ts` measures the sizes in a browser.

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const source = (name: string) => readFileSync(`registry/okui/components/${name}.tsx`, "utf8");

const NAMES = [
  "prompt-input",
  "message",
  "message-scroller",
  "attachment",
  "suggestions",
  "question",
  "voice",
  "voice-note",
  "agent-status",
  "context",
];
// The parts that are controls take the one control radius. The pictures (an orb, the waveform bars)
// are round by shape, not by radius.
const CONTROLS = NAMES.filter((name) => name !== "voice");

describe("the conversation components carry nothing of the three looks", () => {
  for (const name of NAMES) {
    test(`${name} has no look, no depth, no shadow and no hand-mixed color`, () => {
      const text = source(name);
      expect(text).not.toMatch(
        /FieldLookProvider|useFieldLook|flatVariant|POPUP_LOOK|SURFACE_LOOK/,
      );
      expect(text).not.toMatch(/\bdepth\b/);
      expect(text).not.toMatch(/(^|[\s"'`:])(inset-)?shadow-(2xs|xs|sm|md|lg|xl|2xl|lit)\b/);
      expect(text).not.toMatch(
        /\b(bg|text|border|stroke|fill)-(foreground|background|secondary|muted)\/\d/,
      );
      expect(text).not.toMatch(/\bcolor-mix\(/);
      expect(text).not.toMatch(/\bbg-(muted|secondary|accent)\b/);
    });
  }
  for (const name of CONTROLS) {
    test(`${name} has no radius of its own`, () => {
      expect(source(name)).not.toMatch(/\brounded-(full|lg|md|sm|xl|2xl)\b/);
    });
  }
});

describe("PromptInput", () => {
  const field = (props: Record<string, unknown> = {}) =>
    html(
      <PromptInput {...props}>
        <PromptInputHeader>
          <Attachments variant="inline">
            <Attachment name="a.pdf" onRemove={() => {}} />
          </Attachments>
        </PromptInputHeader>
        <PromptInputTextarea />
        <PromptInputFooter>
          <PromptInputAction label="Attach">
            <Icon icon={ArrowUpIcon} />
          </PromptInputAction>
          <PromptInputSubmit />
        </PromptInputFooter>
      </PromptInput>,
    );

  test("is soft by default, and takes bare", () => {
    expect(field()).toContain('data-variant="soft"');
    expect(field({ variant: "bare" })).toContain('data-variant="bare"');
  });

  test("the text inside is always bare: the group draws the box and the mark", () => {
    for (const variant of ["soft", "bare"]) {
      const out = field({ variant });
      expect(out).toMatch(/<textarea[^>]*data-variant="bare"/);
    }
  });

  test("a bare field keeps no side padding on its text or its rows", () => {
    const bare = field({ variant: "bare" });
    expect(bare).toContain("group-data-[variant=bare]/input-group:px-0");
    expect(field({ variant: "soft" })).toMatch(/<textarea[^>]*px-\(--ok-control-md-px\)/);
    expect(bare).not.toMatch(/<textarea[^>]*px-\(--ok-control-md-px\)/);
  });

  test("a bare field draws a mark only when it is asked to", () => {
    const quiet = field({ variant: "bare" });
    expect(quiet).not.toContain("shadow-[inset_0_-1px_0_0_var(--ok-mark)]");
    expect(field({ variant: "bare", focusLine: true })).toContain(
      "shadow-[inset_0_-1px_0_0_var(--ok-mark)]",
    );
  });

  const RUNGS = [
    ["xs", "xs", "icon-xs"],
    ["sm", "sm", "icon-sm"],
    ["default", "md", "icon"],
    ["lg", "lg", "icon-lg"],
    ["xl", "xl", "icon-xl"],
    ["2xl", "2xl", "icon-2xl"],
  ] as const;

  for (const [size, rung] of RUNGS) {
    test(`size ${size}: the buttons are the rung's height, the chip two rungs below`, () => {
      const out = field({ size });
      expect(out).toContain(`data-size="${size}"`);
      // The tools and the send button are both at the rung of the field.
      const buttons = out.match(/<button[^>]*class="[^"]*"/g) ?? [];
      const heights = buttons.filter((tag) => tag.includes(`h-(--ok-control-${rung})`));
      expect(heights.length).toBeGreaterThanOrEqual(2);
      // The chip: two rungs below, held at xs.
      const order = ["xs", "sm", "md", "lg", "xl", "2xl"];
      const chip = order[Math.max(0, order.indexOf(rung) - 2)];
      expect(out).toMatch(new RegExp(`<li[^>]*h-\\(--ok-control-${chip}\\)`));
    });
  }

  test("the send button is the one primary button, and the tools are ghost", () => {
    const out = field({ defaultValue: "x" });
    const submit = out.match(/<button[^>]*\sdata-status="[a-z]+"[^>]*>/)?.[0] ?? "";
    expect(submit).toContain("bg-primary");
    // One primary fill in the whole field: the send button. The tool beside it is a ghost.
    expect(out.match(/\bbg-primary\b/g)?.length).toBe(1);
  });

  test("a composer rounds like a surface and draws no shadow", () => {
    const group = field().match(/<div[^>]*data-slot="input-group"[^>]*>/)?.[0] ?? "";
    expect(group).toContain("rounded-(--ok-radius-surface)");
    expect(group).not.toMatch(/shadow-(xs|sm|md|lg|xl)/);
  });
});

describe("Attachments", () => {
  const chip = (field?: string) =>
    html(
      field ? (
        <PromptInput size={field as "lg"}>
          <PromptInputHeader>
            <Attachments variant="inline">
              <Attachment name="a.pdf" />
            </Attachments>
          </PromptInputHeader>
          <PromptInputTextarea />
        </PromptInput>
      ) : (
        <Attachments variant="inline">
          <Attachment name="a.pdf" />
        </Attachments>
      ),
    );

  test("a chip outside a field is a small control, and its rung can be named", () => {
    expect(chip()).toContain("h-(--ok-control-sm)");
    expect(
      html(
        <Attachments variant="inline" chipSize="lg">
          <Attachment name="a.pdf" />
        </Attachments>,
      ),
    ).toContain("h-(--ok-control-lg)");
  });

  test("a chip in a field is two rungs below it", () => {
    expect(chip("lg")).toContain("h-(--ok-control-sm)");
    expect(chip("2xl")).toContain("h-(--ok-control-lg)");
    expect(chip("xs")).toContain("h-(--ok-control-xs)");
  });

  test("a chip, a row and a tile are one fill step, and a failed one is the destructive tone", () => {
    for (const variant of ["inline", "list", "grid"] as const) {
      const ready = html(<Attachment name="a.pdf" variant={variant} />);
      expect(ready).toContain("bg-(--ok-fill-1)");
      expect(ready).not.toContain("text-danger");
      const failed = html(<Attachment name="a.pdf" variant={variant} status="error" />);
      expect(failed).toContain("text-danger");
    }
  });

  test("the thumbnail of a chip has no fill of its own, so it is not a box in a box", () => {
    const out = html(<Attachment name="a.png" variant="inline" />);
    const thumb = out.match(/<span[^>]*data-slot="attachment-thumb"[^>]*>/)?.[0] ?? "";
    expect(thumb).toContain("rounded-inner");
    expect(thumb).not.toMatch(/\bbg-/);
  });
});

describe("Message", () => {
  test("a person's turn is one fill step with the nested radius set on it, and nothing casts a shadow", () => {
    const user = html(
      <Message from="user">
        <MessageContent>hi</MessageContent>
      </Message>,
    );
    expect(user).toContain("bg-(--ok-fill-2)");
    expect(user).toContain("[--ok-radius-outer:var(--ok-radius-surface)]");
    expect(user).toContain("[--ok-inset:var(--ok-space-inset-sm)]");
    expect(user).not.toMatch(/shadow-/);
  });

  test("a reply has no box at all", () => {
    const reply = html(
      <Message from="assistant">
        <MessageContent>hi</MessageContent>
      </Message>,
    );
    expect(reply).not.toMatch(/\bbg-|shadow-|border|rounded-/);
  });
});

describe("Suggestions", () => {
  const row = (props: Record<string, unknown> = {}) =>
    html(
      <Suggestions layout="wrap" {...props}>
        <Suggestion suggestion="One" />
      </Suggestions>,
    );

  test("are soft Buttons on the ladder by default", () => {
    const out = row();
    expect(out).toContain("bg-secondary");
    expect(out).toContain("h-(--ok-control-sm)");
  });

  test("take ghost, and a rung", () => {
    const out = row({ variant: "ghost", size: "lg" });
    expect(out).not.toContain("bg-secondary");
    expect(out).toContain("h-(--ok-control-lg)");
  });
});

describe("AgentStatus", () => {
  const TONES: Record<AgentPhase, string> = {
    idle: "text-muted-foreground",
    thinking: "text-foreground",
    working: "text-foreground",
    waiting: "text-info",
    paused: "text-muted-foreground",
    done: "text-success",
    error: "text-danger",
  };
  for (const [phase, ink] of Object.entries(TONES) as [AgentPhase, string][]) {
    test(`${phase} is a soft fill in the ink ${ink}`, () => {
      const out = html(<AgentStatus phase={phase} />);
      expect(out).toContain("bg-(--ok-fill-1)");
      expect(out).toContain(ink);
    });
  }

  test("is a control of the ladder, at the rung it is given", () => {
    expect(html(<AgentStatus />)).toContain("h-(--ok-control-md)");
    expect(html(<AgentStatus size="xs" />)).toContain("h-(--ok-control-xs)");
    expect(html(<AgentStatus size="2xl" />)).toContain("h-(--ok-control-2xl)");
  });

  test("its stop button is a ghost icon Button two rungs below", () => {
    const out = html(<AgentStatus phase="working" size="xl" onStop={() => {}} />);
    expect(out).toContain("h-(--ok-control-md)");
    expect(out).toContain('data-action="stop"');
  });
});

describe("VoiceNote", () => {
  test("the bar is a control of its rung and its buttons are two below", () => {
    const out = html(<VoiceNote defaultRecording size="xl" />);
    expect(out).toContain("h-(--ok-control-xl)");
    expect(out).toContain("h-(--ok-control-md)");
    expect(out).toContain("bg-(--ok-fill-2)");
    expect(out).not.toContain("animate-pulse");
  });

  test("the idle button is the bar's own rung", () => {
    expect(html(<VoiceNote size="md" />)).toContain("h-(--ok-control-md)");
  });
});

describe("Context", () => {
  test("is a ghost button at `sm` alone, and two rungs below the field it sits in", () => {
    expect(html(<Context used={1} limit={10} />)).toContain("h-(--ok-control-sm)");
    expect(html(<Context used={1} limit={10} size="xl" />)).toContain("h-(--ok-control-xl)");
    const inField = html(
      <PromptInput size="xl">
        <PromptInputTextarea />
        <PromptInputFooter>
          <Context used={1} limit={10} />
        </PromptInputFooter>
      </PromptInput>,
    );
    expect(inField).toMatch(/data-slot="context"[\s\S]*h-\(--ok-control-md\)/);
  });

  test("the ring is drawn in the ink of its tone", () => {
    expect(html(<Context used={50} limit={100} />)).toContain("text-primary");
    expect(html(<Context used={80} limit={100} />)).toContain("text-warning");
    expect(html(<Context used={95} limit={100} />)).toContain("text-danger");
  });
});
