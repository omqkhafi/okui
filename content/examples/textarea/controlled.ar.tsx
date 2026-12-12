"use client";

import { useState } from "react";

import { Textarea } from "@/components/okui/textarea";

export default function TextareaControlledExample() {
  const [value, setValue] = useState("");
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea
        fullWidth
        aria-label="النبذة"
        placeholder="عرّفنا بنفسك"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <p className="text-sm text-muted-foreground">{value.length} حرفًا</p>
    </div>
  );
}
