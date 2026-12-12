// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Whether something has scrolled past a distance, for a float that shows only after the page has
 * moved, such as a back-to-top button. With no target it follows the page; with one it follows that
 * element. It listens passively and sets state only when the answer changes.
 */
function useFloatScroll(target?: RefObject<HTMLElement | null>, threshold = 80) {
  const [past, setPast] = useState(false);

  useEffect(() => {
    const element = target?.current ?? null;
    const read = () => (element ? element.scrollTop : window.scrollY) > threshold;
    const update = () => setPast(read());
    update();
    const source: HTMLElement | Window = element ?? window;
    source.addEventListener("scroll", update, { passive: true });
    return () => source.removeEventListener("scroll", update);
  }, [target, threshold]);

  return past;
}

export { useFloatScroll };
