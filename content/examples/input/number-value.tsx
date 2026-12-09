"use client";

import { useState } from "react";

import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberValueExample() {
  const [value, setValue] = useState<number | null>(1200);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <NumberInput fullWidth aria-label="Quantity" value={value} onValueChange={setValue} />
      <output dir="ltr" className="text-sm text-muted-foreground">
        {value === null ? "null" : value}
      </output>
    </div>
  );
}
