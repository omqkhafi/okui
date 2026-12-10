"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditFormExample() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
      }}
    >
      <InlineEdit name="title" required label="Title" defaultValue="Field notes" />
      <InlineEdit
        name="note"
        multiline
        label="Note"
        defaultValue="Check the sensors before leaving."
      />
      <Button type="submit" size="sm">
        Send
      </Button>
      {sent ? <output className="text-sm text-muted-foreground">{sent}</output> : null}
    </form>
  );
}
