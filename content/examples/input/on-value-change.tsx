"use client";

import { useState } from "react";

import { Input } from "@/components/okui/input";

export default function InputOnValueChangeExample() {
  const [value, setValue] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Input
        fullWidth
        aria-label="Name"
        placeholder="Name"
        value={value}
        onValueChange={(next, details) => setValue(details?.reason === "clear-press" ? "" : next)}
      />
      <p className="text-sm text-muted-foreground">You typed: {value || "nothing yet"}</p>
    </div>
  );
}
