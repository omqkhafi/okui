// SPDX-License-Identifier: Apache-2.0
"use client";

import { useCallback, useEffect, useState } from "react";

import { DEFAULT_VIEW, readView, viewQuery, type IconsView } from "../../_lib/icons-view";

/**
 * The choices of the Icons page. They start from the address and are written back to it, so a link
 * opens the page as it was. The address is replaced, not pushed: Back leaves the page.
 */
export function useIconsView() {
  const [view, setView] = useState<IconsView>(DEFAULT_VIEW);
  const [ready, setReady] = useState(false);

  // The page is built once, so the address is only known in the browser, after mounting.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setView(readView(window.location.search));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Browsers limit how often the address can change, and a dragged slider changes it often.
    const timer = window.setTimeout(() => {
      const next = `${window.location.pathname}${viewQuery(view)}${window.location.hash}`;
      window.history.replaceState(null, "", next);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [view, ready]);

  const change = useCallback(
    (patch: Partial<IconsView>) => setView((current) => ({ ...current, ...patch })),
    [],
  );

  return { view, change };
}

export type ChangeView = ReturnType<typeof useIconsView>["change"];
