"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Slider, createSliderController } from "@/components/okui/slider";

// A controller moves the slider from anywhere: setValue clamps, snaps to the step and sorts, and
// the change is reported with the "imperative" reason.
export default function SliderControllerExample() {
  const [volume] = React.useState(() => createSliderController<number>());
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <Field>
        <FieldLabel>مستوى الصوت</FieldLabel>
        <Slider defaultValue={40} controller={volume} showValue />
      </Field>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => volume.setValue(0)}>
          كتم
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => volume.setValue(volume.getValue() + 10)}
        >
          أعلى
        </Button>
        <Button variant="secondary" size="sm" onClick={() => volume.focus()}>
          تركيز
        </Button>
      </div>
    </div>
  );
}
