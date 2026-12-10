import * as React from "react";

import { Carousel } from "@/components/okui/carousel";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

const products = ["Item 1", "Item 2", "Item 3", "Item 4", "Item 5", "Item 6"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// `disabled` turns it off for now, as at a width where the same slides lay out as a grid: every
// slide is reachable, and the arrows and dots hide.
export default function CarouselDisabledExample() {
  const [grid, setGrid] = React.useState(false);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center gap-2">
        <Switch id="carousel-grid" checked={grid} onCheckedChange={setGrid} />
        <Label htmlFor="carousel-grid">A grid instead of a carousel</Label>
      </div>
      <Carousel
        aria-label="Products"
        disabled={grid}
        perView={3}
        gap="sm"
        items={products.map(tile)}
        indicators
        className={
          grid
            ? "[&_[data-slot=carousel-content]]:[--carousel-display:grid] [&_[data-slot=carousel-content]]:grid-cols-3"
            : undefined
        }
      />
    </div>
  );
}
