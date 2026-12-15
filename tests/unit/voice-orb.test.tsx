// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { VoiceOrb } from "../../registry/okui/components/voice-orb";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("VoiceOrb", () => {
  test("is decoration unless it is given a name", () => {
    const plain = html(<VoiceOrb />);
    expect(plain).toContain('data-slot="voice-orb"');
    expect(plain).toMatch(/<div[^>]*aria-hidden="true"/);
    expect(plain).not.toContain('role="img"');
  });

  test("with a name it is an image with that name, and not hidden", () => {
    const out = html(<VoiceOrb aria-label="Listening" />);
    expect(out).toContain('role="img"');
    expect(out).toContain('aria-label="Listening"');
    expect(out).not.toMatch(/<div[^>]*data-slot="voice-orb"[^>]*aria-hidden/);
    expect(html(<VoiceOrb aria-labelledby="x" />)).toContain('role="img"');
  });

  test("three layers, the two rings behind the core, all hidden from assistive technology", () => {
    const out = html(<VoiceOrb />);
    expect(out.match(/<span[^>]*aria-hidden="true"/g)?.length).toBe(3);
    expect(out.match(/-z-10/g)?.length).toBe(2);
  });

  test("sizes are 48, 96 and 160 px", () => {
    expect(html(<VoiceOrb size="sm" />)).toContain("size-12");
    expect(html(<VoiceOrb />)).toContain("size-24");
    expect(html(<VoiceOrb size="lg" />)).toContain("size-40");
  });

  test("active says whether it is listening", () => {
    expect(html(<VoiceOrb />)).toContain('data-active=""');
    expect(html(<VoiceOrb active={false} />)).not.toContain("data-active");
  });

  test("it takes a number, an analyser or nothing, and still draws on the server", () => {
    expect(html(<VoiceOrb activity={0.7} />)).toContain("voice-orb");
    expect(html(<VoiceOrb activity={Number.NaN} speed={Number.NaN} />)).toContain("voice-orb");
    expect(html(<VoiceOrb analyser={null} />)).toContain("voice-orb");
  });

  test("the classes of the caller are kept, and the rings are not pointer targets", () => {
    const out = html(<VoiceOrb className="mx-auto" />);
    expect(out).toContain("mx-auto");
    expect(out.match(/pointer-events-none/g)?.length).toBe(2);
  });

  test("uses the theme's ink and logical classes only", () => {
    const out = html(<VoiceOrb />);
    expect(out).toContain("bg-primary");
    expect(out).not.toMatch(/#[0-9a-f]{3,6}\b|rgb\(/i);
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});
