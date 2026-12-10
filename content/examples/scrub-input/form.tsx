"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ScrubInput } from "@/components/okui/scrub-input";

// `name` submits the bare number: no separators and no unit.
export default function ScrubInputFormExample() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="flex w-full max-w-xs flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("width")));
      }}
    >
      <ScrubInput name="width" label="Width" defaultValue={1280} unit="px" fullWidth />
      <Button type="submit">Send</Button>
      {sent ? <p className="text-sm text-muted-foreground">Sent: {sent}</p> : null}
    </form>
  );
}
