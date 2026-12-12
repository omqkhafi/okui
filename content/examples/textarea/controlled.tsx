"use client";

import { useState } from "react";

import { Textarea } from "@/components/okui/textarea";

export default function TextareaControlledExample() {
  const [value, setValue] = useState("");
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea
        fullWidth
        aria-label="Bio"
        placeholder="Tell us about yourself"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <p className="text-sm text-muted-foreground">{value.length} characters</p>
    </div>
  );
}
