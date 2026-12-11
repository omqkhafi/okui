// SPDX-License-Identifier: Apache-2.0
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  DEFAULT_CODE,
  DEFAULT_LOOK,
  encodeLook,
  queryToView,
  shuffleLook,
  viewToQuery,
  type CreateLook,
  DEFAULT_SCENE,
  type Device,
  type Mode,
  type Scene,
} from "../../_lib/create-state";
import { DIRECTION, type Locale } from "../../_lib/locale";
import type { Dir } from "../../_lib/preview-settings";

export type CreateViewState = {
  /** The look: what a preset holds. It is this page's own and is not the site's Preview settings. */
  look: CreateLook;
  /** Changes some choices of the look. */
  setLook: (patch: Partial<CreateLook>) => void;
  /** A random look. */
  shuffle: () => void;
  /** Back to the default look. */
  reset: () => void;
  /** Whether the look is the default one. */
  isDefault: boolean;
  /** The color mode of the preview: the reader's choice, or `null` for the page's own. */
  mode: Mode | null;
  setMode: (mode: Mode) => void;
  /** The direction of the preview, and so its language: the reader's choice, or the page's own. */
  dir: Dir;
  setDir: (dir: Dir) => void;
  device: Device;
  setDevice: (device: Device) => void;
  /** The screen the preview shows. */
  scene: Scene;
  setScene: (scene: Scene) => void;
  /** The preset code of the look. */
  code: string;
  /** The query that holds the look and the view, for the address and the language link. */
  query: string;
  /** Whether the address has been read, so the preview does not show the stored look first. */
  ready: boolean;
};

// The page has two kinds of state, and neither is the site's. The look is what a preset holds: it
// lives in this hook (in memory) and in the address as the preset code, and it starts from the
// defaults or from the address, never from what the Preview settings of the site have stored. It
// reaches only the preview frame of this page; the Preview settings sheet (the header's settings
// button) is the site's own and is neither read nor written here. How the preview is shown (its
// screen, color mode, direction and width) is also this page's alone: it is in the address
// (`?scene=inbox&mode=dark&dir=rtl&device=tablet`) and nowhere else, so it is not in the code. On
// the first load the address is read, and from then on every change is written to it. The address
// is replaced, not pushed, so Back leaves the page and does not step through every choice.
export function useCreateView(locale: Locale): CreateViewState {
  const [look, setLookState] = useState<CreateLook>(DEFAULT_LOOK);
  const [mode, setMode] = useState<Mode | null>(null);
  const [dirChoice, setDirChoice] = useState<Dir | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [scene, setScene] = useState<Scene>(DEFAULT_SCENE);
  const [ready, setReady] = useState(false);

  const apply = useCallback(
    (search: string) => {
      const view = queryToView(search);
      // What the address does not say is the default, so every address means one look.
      setLookState({ ...DEFAULT_LOOK, ...view.look });
      setMode(view.mode ?? null);
      setDirChoice(view.dir && view.dir !== DIRECTION[locale] ? view.dir : null);
      setDevice(view.device ?? "desktop");
      setScene(view.scene ?? DEFAULT_SCENE);
    },
    [locale],
  );

  // The address cannot be read while rendering on the server, so it is read once after mounting.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setReady(true);
    apply(window.location.search);
    const onPop = () => apply(window.location.search);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [apply]);

  const own = DIRECTION[locale];
  // A direction that is the page's own is "follow the page", so the other language's link is clean.
  const dir = dirChoice ?? own;
  const setDir = useCallback((next: Dir) => setDirChoice(next === own ? null : next), [own]);

  const setLook = useCallback(
    (patch: Partial<CreateLook>) => setLookState((current) => ({ ...current, ...patch })),
    [],
  );
  const shuffle = useCallback(
    () => setLookState((current) => ({ ...current, ...shuffleLook() })),
    [],
  );
  const reset = useCallback(() => setLookState(DEFAULT_LOOK), []);
  const code = useMemo(() => encodeLook(look), [look]);
  const query = viewToQuery({ look, mode, dir: dirChoice, device, scene });

  useEffect(() => {
    if (!ready) return;
    const { pathname, hash } = window.location;
    window.history.replaceState(null, "", `${pathname}${query}${hash}`);
  }, [ready, query]);

  return {
    look,
    setLook,
    shuffle,
    reset,
    isDefault: code === DEFAULT_CODE,
    mode,
    setMode,
    dir,
    setDir,
    device,
    setDevice,
    scene,
    setScene,
    code,
    query,
    ready,
  };
}
