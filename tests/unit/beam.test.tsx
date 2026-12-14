// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Beam } from "@/components/okui/beam";

describe("Beam", () => {
  const html = renderToStaticMarkup(<Beam />);

  test("is decoration: hidden, and colorful and running by default", () => {
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-tone="colorful"');
    expect(html).toContain('data-active="true"');
    expect(html).not.toContain("data-once");
  });

  test("a light that starts off has no finish to play", () => {
    const off = renderToStaticMarkup(<Beam active={false} finish="wave" />);
    expect(off).toContain('data-active="false"');
    expect(off).not.toContain("data-finish");
  });

  test("brightness and hue reach the layer", () => {
    const tuned = renderToStaticMarkup(<Beam brightness={1.3} hue={90} />);
    expect(tuned).toContain("--ok-beam-brightness:1.3");
    expect(tuned).toContain("--ok-beam-hue:90deg");
  });

  test("a single turn is shorter than a running one, and a duration wins", () => {
    expect(renderToStaticMarkup(<Beam once />)).toContain("--ok-beam-speed:2000ms");
    expect(renderToStaticMarkup(<Beam once duration={900} />)).toContain("--ok-beam-speed:900ms");
  });

  // A halo is a shadow around the element's own box: turned, the box itself would be seen.
  test("the halo never turns", async () => {
    const css = await Bun.file("registry/okui/styles/foundation.css").text();
    expect(css).toContain(
      '.ok-beam[data-motion="travel"]:not([data-shape="line"], [data-shape="outer"])::before',
    );
    expect(css).toContain('.ok-beam:is([data-motion="pulse"], [data-shape="outer"])::before');
  });

  test("the light holds still unless motion is welcome", async () => {
    const css = await Bun.file("registry/okui/styles/foundation.css").text();
    const still = css.slice(0, css.indexOf("@utility ok-press"));
    expect(still).toContain(".ok-beam::before");
    expect(still).not.toContain("animation: ok-spin var(--ok-beam-speed)");
    expect(css.slice(css.indexOf("@utility ok-press"))).toContain(
      "animation: ok-spin var(--ok-beam-speed)",
    );
  });
});
