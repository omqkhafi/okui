"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

// You own the state with checked and onCheckedChange. A press and your own code change the same value.
export default function SwitchControlledExample() {
  const [on, setOn] = useState(true);

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <Label>
          <Switch checked={on} onCheckedChange={setOn} />
          Auto-save
        </Label>
        <Button variant="ghost" onClick={() => setOn(false)}>
          Turn off
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        {on ? "Your changes are saved as you type." : "Press Save to keep your changes."}
      </p>
    </div>
  );
}
