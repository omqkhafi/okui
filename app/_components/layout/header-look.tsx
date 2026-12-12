// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import {
  DEFAULT_RADIUS,
  RADIUS_REM,
  depthAttr,
  usePreviewSettings,
} from "../../_lib/preview-settings";

// How far the page must move before the header lets go of the top edge, in px. The guard below is
// this tall, so the header floats the moment the guard is no longer in view.
const FLOAT_AFTER = 8;

// The header of every page wears the look chosen in the preview settings: its controls take the
// shape and the radius, and its search field and its edge take the field variant. The colors stay
// the page's own, which the home page sets for its whole box and a docs page leaves alone.
//
// It is flat and as wide as the page at the top, and floats once the page has moved. A guard at the
// very top of the document tells which: an IntersectionObserver reports when it leaves the view, so
// there is no scroll listener. The state is an attribute set from the observer, not React state, so
// it needs no render and never disagrees with the server's markup. The first report is applied with
// no transition (`data-ready` comes a frame later), so a reload in the middle of the page starts
// floating at once, without a flash of the flat bar.
export function HeaderLook({ children }: { children: ReactNode }) {
  const settings = usePreviewSettings();
  const guard = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const target = guard.current;
    const bar = header.current;
    if (!target || !bar) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      bar.toggleAttribute("data-floating", !entry.isIntersecting);
      if (!bar.hasAttribute("data-ready")) {
        frame = requestAnimationFrame(() => bar.setAttribute("data-ready", ""));
      }
    });
    observer.observe(target);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div
        ref={guard}
        className="site-header-guard"
        style={{ blockSize: FLOAT_AFTER }}
        aria-hidden
      />
      <header
        ref={header}
        className="site-header"
        data-pv="shape variant radius"
        data-ok-shape={settings.shape}
        data-look-variant={settings.variant}
        data-look-depth={depthAttr(settings.variant, settings.depth)}
        suppressHydrationWarning
        style={
          settings.radius === DEFAULT_RADIUS
            ? undefined
            : ({ "--ok-radius": `${RADIUS_REM[settings.radius]}rem` } as CSSProperties)
        }
      >
        {children}
      </header>
    </>
  );
}
