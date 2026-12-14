// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { HoldButton, holdNext, type HoldPhase } from "../../registry/okui/components/hold-button";

const run = (events: Parameters<typeof holdNext>[1][], from: HoldPhase = "idle") =>
  events.reduce(holdNext, from);

describe("holdNext", () => {
  test("only a completed hold runs the action", () => {
    expect(run(["start", "complete"])).toBe("running");
    expect(run(["start", "release"])).toBe("short");
    expect(run(["start", "cancel"])).toBe("idle");
    expect(run(["complete"])).toBe("idle");
    expect(run(["start", "release", "complete"])).toBe("short");
  });

  test("nothing starts while it runs or shows success, and an error can be held again", () => {
    expect(run(["start", "complete", "start"])).toBe("running");
    expect(run(["start", "complete", "resolve", "start"])).toBe("success");
    expect(run(["start", "complete", "reject", "start"])).toBe("holding");
    expect(run(["start", "complete", "resolve", "settle"])).toBe("idle");
  });

  test("an activation that cannot be held needs a second one", () => {
    expect(run(["activate"])).toBe("armed");
    expect(run(["activate", "complete"])).toBe("running");
    expect(run(["activate", "settle"])).toBe("idle");
  });
});

describe("HoldButton", () => {
  const html = renderToStaticMarkup(
    <HoldButton variant="destructive" holdDuration={1500}>
      Delete project
    </HoldButton>,
  );

  test("is described as a hold and takes its time from holdDuration", () => {
    expect(html).toContain('data-phase="idle"');
    expect(html).toContain("--ok-hold-ms:1500ms");
    expect(html).toContain("Press and hold to confirm");
    expect(html).toContain("aria-describedby=");
  });

  test("the sweep is a copy a screen reader never reads", () => {
    expect(html).toMatch(/aria-hidden="true"[^>]*data-slot="hold-button-fill"/);
    expect(html).not.toContain('data-full=""');
  });

  test("a destructive one is marked for a person to confirm", () => {
    expect(html).toContain("data-agent-confirm=");
  });
});
