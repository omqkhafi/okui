// SPDX-License-Identifier: Apache-2.0
"use client";

// Buttons that zoom a Choropleth chart in and out, for a chart with `zoomEnabled`. They sit at the
// bottom of the map, on the end edge of the page, and do what the plus and minus keys do.

import { Button } from "@/components/okui/button";
import { useChoroplethZoom } from "@/components/okui/choropleth-chart-context";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { AddIcon } from "@/lib/okui/icons/add";
import { ExpandIcon } from "@/lib/okui/icons/expand";
import { MinusIcon } from "@/lib/okui/icons/minus";
import { cn } from "@/lib/utils";

/** The factor one press of a button or a key zooms by. */
const ZOOM_IN_STEP = 1.2;
const ZOOM_OUT_STEP = 0.8;

type ChoroplethZoomControlsProps = {
  /** Adds a button that puts the map back. False by default. */
  showReset?: boolean;
  className?: string;
};

function ChoroplethZoomControls({ showReset = false, className }: ChoroplethZoomControlsProps) {
  const { zoom, stepZoom, resetZoom } = useChoroplethZoom();
  const messages = useMessages();
  if (!zoom) return null;
  const button = "pointer-events-auto shadow-md";
  return (
    <div
      aria-label={messages.choroplethChartZoomControls}
      className={cn("pointer-events-none absolute end-4 bottom-4 flex flex-col gap-2", className)}
      data-slot="choropleth-chart-controls"
      role="group"
    >
      <Button
        aria-label={messages.choroplethChartZoomIn}
        className={button}
        onClick={() => stepZoom(ZOOM_IN_STEP)}
        size="icon-lg"
        variant="secondary"
      >
        <Icon icon={AddIcon} />
      </Button>
      <Button
        aria-label={messages.choroplethChartZoomOut}
        className={button}
        onClick={() => stepZoom(ZOOM_OUT_STEP)}
        size="icon-lg"
        variant="secondary"
      >
        <Icon icon={MinusIcon} />
      </Button>
      {showReset ? (
        <Button
          aria-label={messages.choroplethChartZoomReset}
          className={button}
          onClick={resetZoom}
          size="icon-lg"
          variant="secondary"
        >
          <Icon icon={ExpandIcon} />
        </Button>
      ) : null}
    </div>
  );
}

export { ChoroplethZoomControls, ZOOM_IN_STEP, ZOOM_OUT_STEP };
export type { ChoroplethZoomControlsProps };
