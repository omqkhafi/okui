"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ColorPicker, createColorPickerController } from "@/components/okui/color-picker";

// يعمل onValueChange في كل خطوة من السحب، وonValueCommit مرة عند انتهائه، وهو الذي يُحفظ عنده.
// ويضبط المتحكّم اللون من أي مكان.
export default function ColorPickerControlledExample() {
  const [picker] = useState(() => createColorPickerController());
  const [value, setValue] = useState("#0ea5e9");
  const [saved, setSaved] = useState("#0ea5e9");
  return (
    <div className="flex flex-col gap-4">
      <ColorPicker
        label="لون السمة"
        value={value}
        onValueChange={setValue}
        onValueCommit={setSaved}
        controller={picker}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => picker.setValue("#663399")}>
          استخدم البنفسجي
        </Button>
        <span className="text-sm text-muted-foreground">
          المحفوظ: <bdi dir="ltr">{saved}</bdi>
        </span>
      </div>
    </div>
  );
}
