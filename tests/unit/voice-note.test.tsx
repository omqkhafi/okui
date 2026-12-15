// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { VoiceNote } from "../../registry/okui/components/voice-note";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("VoiceNote", () => {
  test("idle it is one microphone button", () => {
    const out = html(<VoiceNote />);
    expect(out).toContain('data-slot="voice-note"');
    expect(out).toContain('data-state="idle"');
    expect(out.match(/<button/g)?.length).toBe(1);
    expect(out).not.toContain("voice-note-bar");
  });

  test("a disabled one cannot start", () => {
    expect(html(<VoiceNote disabled />)).toMatch(/<button[^>]*\sdisabled=""/);
    expect(html(<VoiceNote />)).not.toMatch(/<button[^>]*\sdisabled=""/);
  });

  test("recording it is a bar: discard, status, timer, waveform and send", () => {
    const out = html(<VoiceNote defaultRecording />);
    expect(out).toContain('data-state="recording"');
    expect(out).toContain("voice-note-bar");
    expect(out.match(/<button/g)?.length).toBe(2);
    expect(out).toContain('role="status"');
    expect(out).toContain("Recording");
    expect(out).toContain('role="timer"');
    expect(out).toContain("0:00");
    expect(out.match(/scaleY/g)?.length).toBe(32);
  });

  test("controlled, `recording` decides", () => {
    expect(html(<VoiceNote recording />)).toContain('data-state="recording"');
    expect(html(<VoiceNote recording={false} defaultRecording />)).toContain('data-state="idle"');
  });

  test("the timer follows the numerals and stays left to right", () => {
    const out = html(<VoiceNote defaultRecording numerals="arabic" />);
    expect(out).toContain("٠:٠٠");
    expect(out).toMatch(/<bdi dir="ltr"[^>]*role="timer"/);
  });

  test("discarding is a destructive action an agent must ask about", () => {
    const out = html(<VoiceNote defaultRecording />);
    expect(out).toContain("data-agent-confirm=");
  });

  test("your words replace the built-in ones", () => {
    expect(html(<VoiceNote defaultRecording labels={{ recording: "On air" }} />)).toContain(
      "On air",
    );
  });

  test("the classes of the caller are kept, and the bar takes the full width", () => {
    const out = html(<VoiceNote defaultRecording className="max-w-sm" />);
    expect(out).toContain("max-w-sm");
    expect(out).toContain("w-full");
  });

  test("logical classes only", () => {
    const out = html(<VoiceNote defaultRecording />);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});
