// SPDX-License-Identifier: Apache-2.0
import type { CSSProperties } from "react";

import { LogoShapes } from "../logo";

// The mark is 304 by 72: this many slats of equal width.
const SLATS = 38;
const WIDTH = 304 / SLATS;
const SHAPES = "site-footer-wordmark";

// The wordmark closes the page as a row of slats, each a window on the same drawing. Scrolling into
// the footer brings them up as a wave that closes into the mark, and a pointer lifts the slats under
// it. All of it is CSS (globals.css), so the footer sends no script.
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <svg className="site-footer-shapes" aria-hidden="true" focusable="false">
        <defs>
          <LogoShapes id={SHAPES} />
        </defs>
      </svg>
      {/* The wordmark is Latin, so its slats run left to right on every page. */}
      <div className="site-footer-mark" dir="ltr" aria-hidden="true">
        {Array.from({ length: SLATS }, (_, at) => (
          <span
            key={at}
            className="site-footer-slat"
            // `--w` is the slat's place on the wave: rounded, so server and browser agree.
            style={{ "--i": at, "--w": Math.round(Math.sin(at / 3) * 100) / 100 } as CSSProperties}
          >
            <svg
              viewBox={`${at * WIDTH} 0 ${WIDTH} 72`}
              preserveAspectRatio="none"
              fill="currentColor"
              focusable="false"
            >
              <use href={`#${SHAPES}`} />
            </svg>
          </span>
        ))}
      </div>
    </footer>
  );
}
