"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Slider, createSliderController } from "@/components/okui/slider";

// setValue moves the slider from outside: the glide, the bounce and the scroll of the ruler follow.
export default function SliderControllerSteppedExample() {
  const [volume] = React.useState(() => createSliderController<number>());
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <Slider
        variant="stepped"
        label="Volume"
        aria-label="Volume"
        defaultValue={40}
        controller={volume}
        showValue
      />
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => volume.setValue(0)}>
          Mute
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => volume.setValue(volume.getValue() + 10)}
        >
          Louder
        </Button>
      </div>
    </div>
  );
}
