// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  FEEDBACK_EVENTS,
  FeedbackProvider,
  useFeedback,
  type EmitFeedback,
  type FeedbackDetail,
  type FeedbackHandlers,
  type ToggleDetail,
  feedbackSource,
} from "../../registry/okui/lib/feedback";

function capture(wrap: (probe: React.ReactElement) => React.ReactElement): EmitFeedback {
  let emit: EmitFeedback | undefined;
  function Probe() {
    emit = useFeedback();
    return null;
  }
  renderToStaticMarkup(wrap(<Probe />));
  if (!emit) throw new Error("probe did not render");
  return emit;
}

describe("feedback", () => {
  test("the eleven events", () => {
    expect([...FEEDBACK_EVENTS]).toEqual([
      "press",
      "toggle",
      "select",
      "drag",
      "open",
      "close",
      "success",
      "error",
      "warning",
      "notify",
      "dismiss",
    ]);
  });

  test("without a provider emit is a no-op and never throws", () => {
    const emit = capture((probe) => probe);
    for (const event of FEEDBACK_EVENTS)
      expect(() => emit(event, { source: "pointer" })).not.toThrow();
  });

  test("the provider receives each event with its detail", () => {
    const received: [string, FeedbackDetail][] = [];
    const handlers: FeedbackHandlers = Object.fromEntries(
      FEEDBACK_EVENTS.map((event) => [
        event,
        (detail: FeedbackDetail) => received.push([event, detail]),
      ]),
    );
    const emit = capture((probe) => (
      <FeedbackProvider handlers={handlers}>{probe}</FeedbackProvider>
    ));

    const sources = ["pointer", "keyboard", "agent"] as const;
    FEEDBACK_EVENTS.forEach((event, index) =>
      emit(event, { source: sources[index % 3] ?? "pointer", on: index % 2 === 0 }),
    );

    expect(received).toHaveLength(FEEDBACK_EVENTS.length);
    FEEDBACK_EVENTS.forEach((event, index) => {
      expect(received[index]).toEqual([
        event,
        { source: sources[index % 3] ?? "pointer", on: index % 2 === 0 },
      ]);
    });
  });

  test("events without a handler are ignored", () => {
    const pressed: FeedbackDetail[] = [];
    const emit = capture((probe) => (
      <FeedbackProvider handlers={{ press: (detail) => pressed.push(detail) }}>
        {probe}
      </FeedbackProvider>
    ));
    emit("toggle", { source: "keyboard", on: true });
    emit("press", { source: "agent" });
    expect(pressed).toEqual([{ source: "agent" }]);
  });

  test("enabled={false} silences every handler", () => {
    const calls: string[] = [];
    const emit = capture((probe) => (
      <FeedbackProvider enabled={false} handlers={{ press: () => calls.push("press") }}>
        {probe}
      </FeedbackProvider>
    ));
    emit("press", { source: "pointer" });
    expect(calls).toEqual([]);
  });

  test("a toggle carries on, and a handler written for the general detail still fits", () => {
    const seen: ToggleDetail[] = [];
    const general = (detail: FeedbackDetail) => void detail;
    // Written before `on` was required of a toggle: it still type-checks as a toggle handler.
    const handlers: FeedbackHandlers = {
      toggle: (detail) => seen.push(detail),
      select: general,
      press: general,
    };
    const emit = capture((probe) => (
      <FeedbackProvider handlers={handlers}>{probe}</FeedbackProvider>
    ));
    emit("toggle", { source: "pointer", on: true });
    emit("toggle", { source: "keyboard", on: false });
    expect(seen).toEqual([
      { source: "pointer", on: true },
      { source: "keyboard", on: false },
    ]);
    // @ts-expect-error a toggle says which way it went
    emit("toggle", { source: "pointer" });
  });

  test("what UI SDK reports as the source of a change, as the seam names it", () => {
    expect(feedbackSource("mouse")).toBe("pointer");
    expect(feedbackSource("touch")).toBe("pointer");
    expect(feedbackSource("pen")).toBe("pointer");
    expect(feedbackSource("keyboard")).toBe("keyboard");
    expect(feedbackSource("virtual")).toBe("keyboard");
    expect(feedbackSource("agent")).toBe("agent");
    // A reset, a controller or a restored value is nobody's activation.
    expect(feedbackSource("programmatic")).toBeUndefined();
  });
});
