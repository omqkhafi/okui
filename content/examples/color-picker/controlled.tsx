"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ColorPicker, createColorPickerController } from "@/components/okui/color-picker";

// onValueChange runs on every step of a drag; onValueCommit once when it ends, which is the one to
// save on. A controller sets the color from anywhere.
export default function ColorPickerControlledExample() {
  const [picker] = useState(() => createColorPickerController());
  const [value, setValue] = useState("#0ea5e9");
  const [saved, setSaved] = useState("#0ea5e9");
  return (
    <div className="flex flex-col gap-4">
      <ColorPicker
        label="Theme color"
        value={value}
        onValueChange={setValue}
        onValueCommit={setSaved}
        controller={picker}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => picker.setValue("#663399")}>
          Use purple
        </Button>
        <span className="text-sm text-muted-foreground">
          Saved: <bdi dir="ltr">{saved}</bdi>
        </span>
      </div>
    </div>
  );
}
