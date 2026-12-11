// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import { SoundProvider } from "@/lib/okui/sound";

import { useSiteSound } from "../../_lib/site-sound";

/**
 * Gives every component on the site its sound, at the level the reader chose in the header. It is
 * off until they turn it on, so a visit starts silent.
 */
export function SiteSoundProvider({ children }: { children: ReactNode }) {
  const { enabled, volume } = useSiteSound();
  return (
    <SoundProvider enabled={enabled} volume={volume}>
      {children}
    </SoundProvider>
  );
}
