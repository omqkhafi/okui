"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ColorPicker } from "@/components/okui/color-picker";

// The hidden input submits the value under name, like #f97316. A form reset returns the picker to
// its defaultValue, and a disabled one submits nothing.
export default function ColorPickerFormExample() {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("brand")));
      }}
      onReset={() => setSent(null)}
    >
      <ColorPicker name="brand" label="Brand color" defaultValue="#f97316" popover />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm">
          Save
        </Button>
        <Button type="reset" variant="secondary" size="sm">
          Reset
        </Button>
        {sent ? (
          <span className="text-sm text-muted-foreground">
            Submitted: <bdi dir="ltr">{sent}</bdi>
          </span>
        ) : null}
      </div>
    </form>
  );
}
