import * as React from "react";

import { Carousel } from "@/components/okui/carousel";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

const photos = ["Dunes", "Forest", "Glacier", "Canyon", "Meadow", "Harbor"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

type Effect = "slide" | "fade" | "scale";

// `effect` changes how a slide looks as it goes: it only slides, or it also fades or shrinks.
export default function CarouselEffectsExample() {
  const [effect, setEffect] = React.useState<Effect>("fade");
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <ToggleGroup
        aria-label="Effect"
        variant="outline"
        value={[effect]}
        onValueChange={(value) => value[0] && setEffect(value[0] as Effect)}
      >
        <ToggleGroupItem value="slide">Slide</ToggleGroupItem>
        <ToggleGroupItem value="fade">Fade</ToggleGroupItem>
        <ToggleGroupItem value="scale">Scale</ToggleGroupItem>
      </ToggleGroup>
      <Carousel
        aria-label="Photos"
        align="center"
        perView={1.6}
        effect={effect}
        items={photos.map(tile)}
        indicators
      />
    </div>
  );
}
