// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState, type ReactNode } from "react";

import { Segmented, SegmentedItem } from "@/components/okui/segmented";

type Panel = { id: string; label: string; panel: ReactNode };

// The switch of an install block, CLI or Manual: the two panels are drawn on the server and the
// switch only hides the one that is not chosen, so both stay in the page's HTML.
export function InstallTabs({ label, panels }: { label: string; panels: Panel[] }) {
  const [active, setActive] = useState(panels[0]?.id ?? "");
  return (
    <div className="install-tabs">
      <Segmented
        variant="soft"
        aria-label={label}
        value={active}
        onValueChange={(next) => next && setActive(next as string)}
      >
        {panels.map((entry) => (
          <SegmentedItem key={entry.id} value={entry.id}>
            {entry.label}
          </SegmentedItem>
        ))}
      </Segmented>
      {panels.map((entry) => (
        <div
          key={entry.id}
          role="group"
          aria-label={entry.label}
          data-install-panel={entry.id}
          hidden={entry.id !== active}
          className="mt-4"
        >
          {entry.panel}
        </div>
      ))}
    </div>
  );
}
