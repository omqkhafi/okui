"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Slider, createSliderController } from "@/components/okui/slider";

// يحرّك setValue الشريط من الخارج: فيتبعه الانزلاق والارتداد وتمرير المسطرة.
export default function SliderControllerSteppedExample() {
  const [volume] = React.useState(() => createSliderController<number>());
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <Slider
        variant="stepped"
        label="مستوى الصوت"
        aria-label="مستوى الصوت"
        defaultValue={40}
        controller={volume}
        showValue
      />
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
      </div>
    </div>
  );
}
