"use client";

import { useState } from "react";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { MinusIcon } from "@/lib/okui/icons/minus";

const BLOCKS = ["col-span-2", "", "", "col-span-2", "", "col-span-2"];

export default function ButtonGroupVerticalExample() {
  const [zoom, setZoom] = useState(100);

  return (
    <div className="relative h-64 w-full max-w-sm overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <div
        aria-hidden
        className="grid size-full grid-cols-3 gap-3 p-4 transition-transform duration-200 ease-(--ok-ease-out) motion-reduce:transition-none"
        style={{ transform: `scale(${zoom / 100})` }}
      >
        {BLOCKS.map((span, n) => (
          <div key={n} className={`rounded-(--ok-radius-surface) bg-muted ${span}`} />
        ))}
      </div>
      <p
        role="status"
        className="absolute start-3 bottom-3 rounded-(--ok-radius-control) bg-popover px-2 py-1 text-xs tabular-nums text-popover-foreground shadow-md"
      >
        {zoom}%
      </p>
      <ButtonGroup
        orientation="vertical"
        aria-label="Zoom"
        className="absolute end-3 bottom-3 rounded-(--ok-radius-control) bg-popover shadow-md"
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom in"
          disabled={zoom >= 200}
          focusableWhenDisabled
          onClick={() => setZoom((n) => n + 25)}
        >
          <Icon icon={AddIcon} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom out"
          disabled={zoom <= 50}
          focusableWhenDisabled
          onClick={() => setZoom((n) => n - 25)}
        >
          <Icon icon={MinusIcon} />
        </Button>
      </ButtonGroup>
    </div>
  );
}
