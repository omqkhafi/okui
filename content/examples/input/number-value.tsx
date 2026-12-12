"use client";

import { useState } from "react";

import { NumberInput } from "@/components/okui/number-input";
import { useEffect } from "react"; // @outcome
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputNumberValueExample() {
  const [value, setValue] = useState<number | null>(1200);
  const outcome = useOutcome(); // @outcome
  useEffect(() => outcome(value), [value, outcome]); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <NumberInput fullWidth aria-label="Quantity" value={value} onValueChange={setValue} />
    </div>
  );
}
